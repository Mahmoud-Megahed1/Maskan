import json
import sys
from pathlib import Path

from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from src.main import app
from src.location_mapper import resolve_location
from src.main import KNOWN_CITIES, KNOWN_TOWNS, KNOWN_DISTRICTS

client = TestClient(app)


def test_health() -> None:
    res = client.get("/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["models_loaded"] is True


def test_predict_sale_new_cairo() -> None:
    payload = {
        "city": "Cairo",
        "district": "New Cairo - El Lotus",
        "property_type": "Apartment",
        "listing_type": "sale",
        "area": 180.0,
        "bedrooms": 3,
        "bathrooms": 2,
        "finishing": "Lux",
        "asking_price": 7500000.0,
        "amenities": ["Elevator", "Security", "Parking"],
    }
    res = client.post("/predict", json=payload)
    assert res.status_code == 200
    data = res.json()
    print("Sale New Cairo ->", data)
    assert data["estimated_fair_price"] > 1_000_000
    assert data["price_per_sqm"] > 5_000
    assert data["deal_rating"] in {"good", "fair", "bad"}
    assert 0.45 <= data["confidence_score"] <= 0.95


def test_predict_rent_maadi() -> None:
    payload = {
        "city": "Cairo",
        "district": "Maadi - Degla & Sarayat",
        "property_type": "Apartment",
        "listing_type": "rent",
        "area": 150.0,
        "bedrooms": 3,
        "bathrooms": 2,
        "finishing": "Lux",
        "asking_price": 25000.0,
        "amenities": ["Elevator", "Security"],
    }
    res = client.post("/predict", json=payload)
    assert res.status_code == 200
    data = res.json()
    print("Rent Maadi ->", data)
    assert 3_000 < data["estimated_fair_price"] < 200_000
    assert data["deal_rating"] in {"good", "fair", "bad"}


def test_predict_damietta_town_match() -> None:
    payload = {
        "city": "Damietta & Dakahlia",
        "district": "New Damietta City",
        "property_type": "Apartment",
        "listing_type": "sale",
        "area": 140.0,
        "bedrooms": 3,
        "bathrooms": 2,
        "finishing": "Semi",
        "asking_price": 3000000.0,
        "amenities": [],
    }
    res = client.post("/predict", json=payload)
    assert res.status_code == 200
    data = res.json()
    print("Damietta ->", data)
    assert data["estimated_fair_price"] > 500_000


def test_predict_unknown_district_fallback() -> None:
    payload = {
        "city": "UnknownCity",
        "district": "Completely Unseen District",
        "property_type": "Apartment",
        "listing_type": "sale",
        "area": 140.0,
        "bedrooms": 3,
        "bathrooms": 2,
        "finishing": "Semi",
        "asking_price": 3000000.0,
        "amenities": [],
    }
    res = client.post("/predict", json=payload)
    assert res.status_code == 200
    data = res.json()
    print("Fallback Unseen ->", data)
    assert data["estimated_fair_price"] > 500_000
    assert data["confidence_score"] < 0.70


def test_deal_rating_extremes() -> None:
    base = {
        "city": "Cairo",
        "district": "New Cairo - El Lotus",
        "property_type": "Apartment",
        "listing_type": "sale",
        "area": 180.0,
        "bedrooms": 3,
        "bathrooms": 2,
        "finishing": "Lux",
        "amenities": ["Elevator"],
    }
    cheap = client.post("/predict", json={**base, "asking_price": 1000000.0}).json()
    overpriced = client.post("/predict", json={**base, "asking_price": 50000000.0}).json()
    assert cheap["deal_rating"] == "good"
    assert overpriced["deal_rating"] == "bad"


def test_nan_and_validation_edges() -> None:
    nan_res = client.post(
        "/predict",
        content='{"city":"Cairo","district":"Maadi","property_type":"Apartment","listing_type":"sale","area":NaN,"bedrooms":2,"bathrooms":1,"finishing":"Lux","asking_price":3000000,"amenities":[]}',
        headers={"Content-Type": "application/json"},
    )
    assert nan_res.status_code == 422

    ws_res = client.post(
        "/predict",
        json={
            "city": "   ",
            "district": "   ",
            "property_type": "Apartment",
            "listing_type": "sale",
            "area": 120.0,
            "bedrooms": 2,
            "bathrooms": 1,
            "finishing": "Lux",
            "asking_price": 3000000.0,
            "amenities": [],
        },
    )
    assert ws_res.status_code == 422


def test_unknown_not_overconfident() -> None:
    res = client.post(
        "/predict",
        json={
            "city": "Unknown",
            "district": "Unknown",
            "property_type": "Apartment",
            "listing_type": "sale",
            "area": 150.0,
            "bedrooms": 3,
            "bathrooms": 2,
            "finishing": "Lux",
            "asking_price": 5000000.0,
            "amenities": [],
        },
    )
    assert res.status_code == 200
    assert res.json()["confidence_score"] < 0.70


def test_arabic_amenities_match_english() -> None:
    base = {
        "city": "Cairo",
        "district": "New Cairo - El Lotus",
        "property_type": "Apartment",
        "listing_type": "sale",
        "area": 180.0,
        "bedrooms": 3,
        "bathrooms": 2,
        "finishing": "Lux",
        "asking_price": 7500000.0,
    }
    en = client.post("/predict", json={**base, "amenities": ["Elevator", "Swimming Pool", "Security", "Parking", "Garden", "Gym"]}).json()
    ar = client.post("/predict", json={**base, "amenities": ["مصعد", "حمام سباحه", "أمن وحراسة", "موقف سيارات", "حديقة خاصة", "صالة رياضية (جيم)"]}).json()
    assert en["estimated_fair_price"] == ar["estimated_fair_price"]


def test_location_mapper_determinism_and_all_68_districts() -> None:
    palm = resolve_location("Giza", "Compound Palm Hills October", KNOWN_CITIES, KNOWN_TOWNS, KNOWN_DISTRICTS)
    assert palm.city == "Giza" and palm.town == "6 October City"

    alex = resolve_location("Alexandria", "Alexandria", KNOWN_CITIES, KNOWN_TOWNS, KNOWN_DISTRICTS)
    assert alex.city == "Alexandria" and alex.match_level == "city"

    maadi = resolve_location("Cairo", "Maadi", KNOWN_CITIES, KNOWN_TOWNS, KNOWN_DISTRICTS)
    assert maadi.district == "Maadi"

    data = json.loads((ROOT / "data" / "egypt_cities_districts.json").read_text(encoding="utf-8"))
    for city_obj in data:
        for d in city_obj["Districts"]:
            en_loc = resolve_location(city_obj["CityNameEn"], d["DistrictNameEn"], KNOWN_CITIES, KNOWN_TOWNS, KNOWN_DISTRICTS)
            ar_loc = resolve_location(city_obj["CityNameAr"], d["DistrictNameAr"], KNOWN_CITIES, KNOWN_TOWNS, KNOWN_DISTRICTS)
            assert en_loc.city in KNOWN_CITIES, f"Unmapped EN city: {d['DistrictNameEn']} -> {en_loc}"
            assert en_loc == ar_loc, f"Mismatch AR vs EN for {d['DistrictNameEn']}: {ar_loc} vs {en_loc}"


if __name__ == "__main__":
    test_health()
    test_predict_sale_new_cairo()
    test_predict_rent_maadi()
    test_predict_damietta_town_match()
    test_predict_unknown_district_fallback()
    test_deal_rating_extremes()
    test_nan_and_validation_edges()
    test_unknown_not_overconfident()
    test_arabic_amenities_match_english()
    test_location_mapper_determinism_and_all_68_districts()
    print("ALL API TESTS PASSED!")
