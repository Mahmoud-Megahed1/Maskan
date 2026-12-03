"""
Maskan AI — Real Estate Price Valuation FastAPI Microservice
Exposes:
- GET  /health
- POST /predict
"""

import json
from pathlib import Path
from typing import Literal

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel, Field

from src.location_mapper import resolve_location
from src.train import engineer_inference_features

BASE_DIR = Path(__file__).resolve().parent.parent
ARTIFACTS_DIR = BASE_DIR / "artifacts"

sale_model = joblib.load(ARTIFACTS_DIR / "sale_model.joblib")
rent_model = joblib.load(ARTIFACTS_DIR / "rent_model.joblib")
metadata = json.loads((ARTIFACTS_DIR / "metadata.json").read_text(encoding="utf-8"))

KNOWN_CITIES: set[str] = set(metadata["known_cities"])
KNOWN_TOWNS: set[str] = set(metadata["known_towns"])
KNOWN_DISTRICTS: set[str] = set(metadata["known_districts"])
DISTRICT_COUNTS: dict[str, int] = metadata["district_counts"]

FINISHING_FACTOR: dict[str, float] = {
    "core": 0.88,
    "semi": 0.94,
    "lux": 1.00,
    "ultra lux": 1.10,
}

CANONICAL_PROPERTY_TYPES = {
    "apartment": "Apartment",
    "villa": "Villa",
    "townhouse": "Townhouse",
    "duplex": "Duplex",
    "chalet": "Chalet",
    "penthouse": "Penthouse",
    "studio": "Studio",
}

app = FastAPI(
    title="Maskan AI Valuation Service",
    description="Egyptian Real Estate Price Valuation & Deal Rating Microservice",
    version="1.1.0",
)


class ValuationRequest(BaseModel):
    city: str = Field(..., min_length=1, examples=["Cairo"])
    district: str = Field(..., min_length=1, examples=["New Cairo - El Lotus"])
    property_type: str = Field(..., examples=["Apartment"])
    listing_type: Literal["sale", "rent"] = Field(..., examples=["sale"])
    area: float = Field(..., gt=10, le=5000, examples=[180.0])
    bedrooms: int = Field(..., ge=0, le=30, examples=[3])
    bathrooms: int = Field(..., ge=0, le=30, examples=[2])
    finishing: str = Field(default="Lux", examples=["Lux"])
    asking_price: float = Field(..., gt=0, examples=[7500000.0])
    amenities: list[str] = Field(default_factory=list, examples=[["Elevator", "Security", "Parking"]])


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
    amen_lower = {a.strip().lower() for a in req.amenities}

    has_pool = int("swimming pool" in amen_lower or "pool" in amen_lower)
    has_gym = int("gym" in amen_lower)
    has_security = int("security" in amen_lower)
    has_parking = int("parking" in amen_lower)
    has_garden = int("garden" in amen_lower)
    has_elevator = int("elevator" in amen_lower)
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
