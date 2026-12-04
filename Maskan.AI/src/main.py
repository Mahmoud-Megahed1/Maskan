import json
import math
from pathlib import Path
from typing import Any, Literal

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field

from src.location_mapper import resolve_location
from src.features import engineer_inference_features

BASE_DIR = Path(__file__).resolve().parent.parent
ARTIFACTS_DIR = BASE_DIR / "artifacts"


def _set_single_threaded(model: Any) -> Any:
    if hasattr(model, "n_jobs"):
        model.n_jobs = 1
    if hasattr(model, "estimators_"):
        for est in model.estimators_:
            _set_single_threaded(est)
    if hasattr(model, "steps"):
        for _, step in model.steps:
            _set_single_threaded(step)
    return model


sale_model = _set_single_threaded(joblib.load(ARTIFACTS_DIR / "sale_model.joblib"))
rent_model = _set_single_threaded(joblib.load(ARTIFACTS_DIR / "rent_model.joblib"))
metadata = json.loads((ARTIFACTS_DIR / "metadata.json").read_text(encoding="utf-8"))

KNOWN_CITIES: set[str] = {c for c in metadata["known_cities"] if c and c != "Unknown"}
KNOWN_TOWNS: set[str] = {t for t in metadata["known_towns"] if t and t != "Unknown"}
KNOWN_DISTRICTS: set[str] = {d for d in metadata["known_districts"] if d and d != "Unknown"}
DISTRICT_COUNTS: dict[str, int] = {
    k: v for k, v in metadata["district_counts"].items() if k and k != "Unknown"
}

FINISHING_FACTOR: dict[str, float] = {
    "core": 0.88,
    "core & shell": 0.88,
    "unfinished": 0.88,
    "semi": 0.94,
    "semi-finished": 0.94,
    "lux": 1.00,
    "super lux": 1.05,
    "ultra lux": 1.10,
}

CANONICAL_PROPERTY_TYPES = {
    "apartment": "Apartment",
    "hotel apartment": "Apartment",
    "villa": "Villa",
    "twin house": "Villa",
    "palace": "Villa",
    "townhouse": "Townhouse",
    "duplex": "Duplex",
    "ivilla": "Duplex",
    "chalet": "Chalet",
    "cabin": "Chalet",
    "penthouse": "Penthouse",
    "roof": "Penthouse",
    "studio": "Studio",
}

app = FastAPI(
    title="Maskan AI Valuation Service",
    description="Egyptian Real Estate Price Valuation & Deal Rating Microservice",
    version="1.1.0",
)


def _sanitize_json(obj: Any) -> Any:
    if isinstance(obj, float):
        return str(obj) if (math.isnan(obj) or math.isinf(obj)) else obj
    if isinstance(obj, list):
        return [_sanitize_json(x) for x in obj]
    if isinstance(obj, tuple):
        return [_sanitize_json(x) for x in obj]
    if isinstance(obj, dict):
        return {k: _sanitize_json(v) for k, v in obj.items()}
    return obj


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(status_code=422, content={"detail": _sanitize_json(exc.errors())})


class ValuationRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    city: str = Field(..., min_length=1, max_length=120, examples=["Cairo"])
    district: str = Field(..., min_length=1, max_length=120, examples=["New Cairo - El Lotus"])
    property_type: str = Field(..., min_length=1, max_length=120, examples=["Apartment"])
    listing_type: Literal["sale", "rent"] = Field(..., examples=["sale"])
    area: float = Field(..., gt=10, le=5000, allow_inf_nan=False, examples=[180.0])
    bedrooms: int = Field(..., ge=0, le=30, examples=[3])
    bathrooms: int = Field(..., ge=0, le=30, examples=[2])
    finishing: str = Field(default="Lux", min_length=1, max_length=120, examples=["Lux"])
    asking_price: float = Field(..., gt=0, allow_inf_nan=False, examples=[7500000.0])
    amenities: list[str] = Field(default_factory=list, max_length=50, examples=[["Elevator", "Security", "Parking"]])


class ValuationResponse(BaseModel):
    estimated_fair_price: float
    deal_rating: Literal["good", "fair", "bad"]
    price_per_sqm: float
    confidence_score: float


@app.get("/health")
def health_check() -> dict:
    return {
        "status": "ok",
        "models_loaded": True,
        "sale_model": metadata["sale"]["selected_model"],
        "sale_r2_log": metadata["sale"]["best_metrics"]["r2_log"],
        "rent_model": metadata["rent"]["selected_model"],
        "rent_r2_log": metadata["rent"]["best_metrics"]["r2_log"],
    }


def _has_any(blob: str, keywords: tuple[str, ...]) -> int:
    return int(any(kw in blob for kw in keywords))


@app.post("/predict", response_model=ValuationResponse)
def predict_price(req: ValuationRequest) -> ValuationResponse:
    loc = resolve_location(
        city_input=req.city,
        district_input=req.district,
        known_cities=KNOWN_CITIES,
        known_towns=KNOWN_TOWNS,
        known_districts=KNOWN_DISTRICTS,
    )

    prop_type = CANONICAL_PROPERTY_TYPES.get(req.property_type.strip().lower(), "Apartment")
    amen_blob = " | ".join(a.strip().lower() for a in req.amenities if a and a.strip())

    has_pool = _has_any(amen_blob, ("pool", "سباح"))
    has_gym = _has_any(amen_blob, ("gym", "جيم", "صالة رياض"))
    has_security = _has_any(amen_blob, ("security", "أمن", "حراس"))
    has_parking = _has_any(amen_blob, ("parking", "موقف", "جراج"))
    has_garden = _has_any(amen_blob, ("garden", "حديق"))
    has_elevator = _has_any(amen_blob, ("elevator", "lobby", "مصعد", "أسانسير"))
    amenity_count = has_pool + has_gym + has_security + has_parking + has_garden + has_elevator

    row = pd.DataFrame([{
        "area_value": float(req.area),
        "bedrooms": float(req.bedrooms),
        "bathrooms": float(req.bathrooms),
        "has_pool": has_pool,
        "has_gym": has_gym,
        "has_security": has_security,
        "has_parking": has_parking,
        "has_garden": has_garden,
        "has_elevator": has_elevator,
        "amenity_count": amenity_count,
        "property_type": prop_type,
        "city": loc.city,
        "town": loc.town,
        "district": loc.district,
    }])
    row = engineer_inference_features(row)

    model = sale_model if req.listing_type == "sale" else rent_model
    base_r2 = metadata[req.listing_type]["best_metrics"]["r2_log"]

    pred_log = float(model.predict(row)[0])
    base_price = float(np.expm1(pred_log))

    finishing_mult = FINISHING_FACTOR.get(req.finishing.strip().lower(), 1.0)
    estimated_fair_price = round(base_price * finishing_mult, 2)
    price_per_sqm = round(estimated_fair_price / req.area, 2)

    ratio = req.asking_price / estimated_fair_price if estimated_fair_price > 0 else 1.0
    if ratio < 0.85:
        deal_rating: Literal["good", "fair", "bad"] = "good"
    elif ratio > 1.15:
        deal_rating = "bad"
    else:
        deal_rating = "fair"

    support = DISTRICT_COUNTS.get(loc.district, 0)
    if loc.match_level == "district" and support >= 50:
        loc_bonus = 0.06
    elif loc.match_level in {"district", "town"}:
        loc_bonus = 0.0
    elif loc.match_level == "city":
        loc_bonus = -0.08
    else:
        loc_bonus = -0.22

    confidence_score = round(min(0.95, max(0.45, base_r2 + loc_bonus)), 2)

    return ValuationResponse(
        estimated_fair_price=estimated_fair_price,
        deal_rating=deal_rating,
        price_per_sqm=price_per_sqm,
        confidence_score=confidence_score,
    )
