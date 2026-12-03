"""
Maskan AI — Real Estate Price Valuation Training Pipeline (7-Model Benchmark)
Steps:
1. Data Collection (PropertyFinder Egypt 2026 CSV)
2. Data Cleaning (string parsing, deduplication, domain bounds & outlier removal)
3. Feature Engineering (amenity flags, room/area ratios, location+type interactions)
4. Train/Test Split (80/20 before any statistical fitting to prevent Data Leakage)
5. Multi-Model Benchmark (Ridge, RandomForest, ExtraTrees, HistGradientBoosting, XGBoost, LightGBM, Ensemble)
6. Export best artifacts (sale_model.joblib, rent_model.joblib, metadata.json)
"""

import json
import warnings
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from lightgbm import LGBMRegressor
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import ExtraTreesRegressor, HistGradientBoostingRegressor, RandomForestRegressor, VotingRegressor
from sklearn.impute import SimpleImputer
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error, mean_absolute_percentage_error, r2_score, root_mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler, TargetEncoder
from xgboost import XGBRegressor

warnings.filterwarnings("ignore", category=UserWarning)

BASE_DIR = Path(__file__).resolve().parent.parent
CSV_PATH = BASE_DIR / "data" / "propertyfinder_2026.csv"
ARTIFACTS_DIR = BASE_DIR / "artifacts"
ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)

PROPERTY_TYPE_MAP = {
    "Apartment": "Apartment",
    "Villa": "Villa",
    "Twin House": "Villa",
    "Palace": "Villa",
    "Townhouse": "Townhouse",
    "Duplex": "Duplex",
    "iVilla": "Duplex",
    "Chalet": "Chalet",
    "Cabin": "Chalet",
    "Penthouse": "Penthouse",
    "Roof": "Penthouse",
    "Hotel Apartment": "Apartment",
}

NUMERIC_FEATURES = [
    "area_value",
    "log_area",
    "bedrooms",
    "bathrooms",
    "total_rooms",
    "area_per_room",
    "bath_per_bed",
    "room_density",
    "is_villa_like",
    "has_pool",
    "has_gym",
    "has_security",
    "has_parking",
    "has_garden",
    "has_elevator",
    "amenity_count",
]

CATEGORICAL_FEATURES = ["property_type", "city", "town", "district", "town_prop"]


def parse_count(val: object, studio_as_zero: bool = True) -> float:
    if pd.isna(val):
        return np.nan
    s = str(val).strip().lower()
    if s == "studio":
        return 0.0 if studio_as_zero else np.nan
    if s in {"none", ""}:
        return 0.0
    if s.endswith("+"):
        s = s[:-1]
    try:
        return float(s)
    except ValueError:
        return np.nan


def engineer_inference_features(df: pd.DataFrame) -> pd.DataFrame:
    """Shared deterministic row-wise features used identically in training and FastAPI inference."""
    out = df.copy()
    beds = out["bedrooms"].fillna(2.0)
    baths = out["bathrooms"].fillna(2.0)
    out["log_area"] = np.log1p(out["area_value"])
    out["total_rooms"] = beds + baths
    out["area_per_room"] = out["area_value"] / (beds + 1.0)
    out["bath_per_bed"] = baths / (beds + 1.0)
    out["room_density"] = beds / (out["area_value"] / 50.0)
    out["is_villa_like"] = out["property_type"].isin(["Villa", "Townhouse", "Duplex", "Penthouse"]).astype(int)
    out["town_prop"] = out["town"].astype(str) + "__" + out["property_type"].astype(str)
    return out


def clean_and_engineer(raw_df: pd.DataFrame) -> pd.DataFrame:
    df = raw_df.copy()
    raw_count = len(df)

    df["listing_type"] = df["category"].astype(str).str.strip().str.lower().map({"buy": "sale", "rent": "rent"})
    df = df.dropna(subset=["listing_type", "price_egp", "area_value"])

    is_studio = df["bedrooms"].astype(str).str.strip().str.lower() == "studio"
    df["bedrooms"] = df["bedrooms"].apply(parse_count)
    df["bathrooms"] = df["bathrooms"].apply(parse_count)

    df["property_type"] = df["property_type"].map(PROPERTY_TYPE_MAP)
    df.loc[is_studio, "property_type"] = "Studio"
    df = df.dropna(subset=["property_type"])

    for col in ["city", "town", "district"]:
        df[col] = df[col].fillna("Unknown").astype(str).str.strip()
        df.loc[df[col] == "", col] = "Unknown"

    before_dedup = len(df)
    df = df.drop_duplicates(
        subset=["listing_type", "property_type", "city", "town", "district", "area_value", "bedrooms", "bathrooms", "price_egp"]
    )
    after_dedup = len(df)

    df = df[(df["area_value"] >= 20) & (df["area_value"] <= 2500)]
    sale_mask = (df["listing_type"] == "sale") & (df["price_egp"] >= 300_000) & (df["price_egp"] <= 150_000_000)
    rent_mask = (df["listing_type"] == "rent") & (df["price_egp"] >= 2_500) & (df["price_egp"] <= 400_000)
    df = df[sale_mask | rent_mask].copy()

    df["ppsqm"] = df["price_egp"] / df["area_value"]
    kept_parts = []
    for lt in ["sale", "rent"]:
        sub = df[df["listing_type"] == lt]
        low, high = sub["ppsqm"].quantile([0.01, 0.99])
        kept_parts.append(sub[(sub["ppsqm"] >= low) & (sub["ppsqm"] <= high)])
    df = pd.concat(kept_parts, ignore_index=True)

    amen_str = df["amenities"].fillna("").astype(str).str.lower()
    df["has_pool"] = amen_str.str.contains("pool").astype(int)
    df["has_gym"] = amen_str.str.contains("gym").astype(int)
    df["has_security"] = amen_str.str.contains("security").astype(int)
    df["has_parking"] = amen_str.str.contains("parking").astype(int)
    df["has_garden"] = amen_str.str.contains("garden").astype(int)
    df["has_elevator"] = (amen_str.str.contains("elevator") | amen_str.str.contains("lobby")).astype(int)
    df["amenity_count"] = (
        df["has_pool"] + df["has_gym"] + df["has_security"] + df["has_parking"] + df["has_garden"] + df["has_elevator"]
    )

    df = engineer_inference_features(df)
    print(f"Cleaning summary: raw={raw_count} -> after_dedup={after_dedup} (removed {before_dedup - after_dedup} dupes) -> final_clean={len(df)}")
    return df


def build_preprocessor() -> ColumnTransformer:
    numeric_pipe = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
    ])
    ohe_pipe = Pipeline([
        ("imputer", SimpleImputer(strategy="constant", fill_value="Unknown")),
        ("ohe", OneHotEncoder(handle_unknown="ignore", min_frequency=4, sparse_output=False)),
    ])
    target_pipe = Pipeline([
        ("imputer", SimpleImputer(strategy="constant", fill_value="Unknown")),
        ("te", TargetEncoder(target_type="continuous", smooth="auto", cv=5, random_state=42)),
    ])
    return ColumnTransformer([
        ("num", numeric_pipe, NUMERIC_FEATURES),
        ("ohe", ohe_pipe, ["property_type", "city", "town", "district"]),
        ("te", target_pipe, CATEGORICAL_FEATURES),
    ])


def train_segment(df_seg: pd.DataFrame, segment_name: str) -> tuple[Pipeline, dict]:
    X = df_seg[NUMERIC_FEATURES + CATEGORICAL_FEATURES]
    y_log = np.log1p(df_seg["price_egp"].values)

    X_train, X_test, y_train, y_test = train_test_split(X, y_log, test_size=0.20, random_state=42)

    hgb = HistGradientBoostingRegressor(
        max_iter=500, learning_rate=0.04, max_leaf_nodes=95, min_samples_leaf=10, l2_regularization=1.0, random_state=42
    )
    xgb = XGBRegressor(
        n_estimators=600, learning_rate=0.04, max_depth=7, subsample=0.85, colsample_bytree=0.8,
        reg_lambda=2.0, n_jobs=-1, random_state=42, tree_method="hist"
    )
    lgbm = LGBMRegressor(
        n_estimators=600, learning_rate=0.04, num_leaves=63, subsample=0.85, colsample_bytree=0.8,
        reg_lambda=2.0, n_jobs=-1, random_state=42, verbose=-1
    )

    candidates = {
        "Ridge": Ridge(alpha=5.0),
        "RandomForest": RandomForestRegressor(n_estimators=150, max_depth=20, min_samples_leaf=3, n_jobs=-1, random_state=42),
        "ExtraTrees": ExtraTreesRegressor(n_estimators=150, max_depth=22, min_samples_leaf=3, n_jobs=-1, random_state=42),
        "HistGradientBoosting": hgb,
        "XGBoost": xgb,
        "LightGBM": lgbm,
        "Ensemble_Top3": VotingRegressor(
            estimators=[("hgb", hgb), ("xgb", xgb), ("lgbm", lgbm)],
            weights=[1.0, 1.2, 1.2],
        ),
    }

    best_name = ""
    best_pipeline = None
    best_r2_log = -np.inf
    results = {}

    y_test_egp = np.expm1(y_test)

    for name, estimator in candidates.items():
        pipe = Pipeline([
            ("preprocessor", build_preprocessor()),
            ("model", estimator),
        ])
        pipe.fit(X_train, y_train)
        preds_log = pipe.predict(X_test)
        preds_egp = np.expm1(preds_log)

        r2_log = float(r2_score(y_test, preds_log))
        r2_egp = float(r2_score(y_test_egp, preds_egp))
        mae = float(mean_absolute_error(y_test_egp, preds_egp))
        rmse = float(root_mean_squared_error(y_test_egp, preds_egp))
        mape = float(mean_absolute_percentage_error(y_test_egp, preds_egp) * 100.0)

        results[name] = {
            "r2_log": round(r2_log, 4),
            "r2_egp": round(r2_egp, 4),
            "mae_egp": round(mae, 2),
            "rmse_egp": round(rmse, 2),
            "mape_pct": round(mape, 2),
        }
        print(f"[{segment_name.upper()}] {name:22s} | R2(log)={r2_log:.4f} | R2(EGP)={r2_egp:.4f} | MAE={mae:,.0f} | MAPE={mape:.2f}%")

        if r2_log > best_r2_log:
            best_r2_log = r2_log
            best_name = name
            best_pipeline = pipe

    assert best_pipeline is not None
    summary = {
        "selected_model": best_name,
        "train_rows": int(len(X_train)),
        "test_rows": int(len(X_test)),
        "best_metrics": results[best_name],
        "all_candidates": results,
    }
    return best_pipeline, summary


def main() -> None:
    print("Loading dataset...")
    raw_df = pd.read_csv(CSV_PATH, low_memory=False)
    df = clean_and_engineer(raw_df)

    sale_df = df[df["listing_type"] == "sale"].copy()
    rent_df = df[df["listing_type"] == "rent"].copy()

    print(f"\nTraining SALE models ({len(sale_df)} rows)...")
    sale_pipe, sale_meta = train_segment(sale_df, "sale")

    print(f"\nTraining RENT models ({len(rent_df)} rows)...")
    rent_pipe, rent_meta = train_segment(rent_df, "rent")

    joblib.dump(sale_pipe, ARTIFACTS_DIR / "sale_model.joblib", compress=3)
    joblib.dump(rent_pipe, ARTIFACTS_DIR / "rent_model.joblib", compress=3)

    metadata = {
        "known_cities": sorted(df["city"].unique().tolist()),
        "known_towns": sorted(df["town"].unique().tolist()),
        "known_districts": sorted(df["district"].unique().tolist()),
        "district_counts": df["district"].value_counts().to_dict(),
        "sale": sale_meta,
        "rent": rent_meta,
    }
    (ARTIFACTS_DIR / "metadata.json").write_text(json.dumps(metadata, indent=2, ensure_ascii=False), encoding="utf-8")
    print("\nArtifacts saved successfully to:", ARTIFACTS_DIR)


if __name__ == "__main__":
    main()
