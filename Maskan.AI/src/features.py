import numpy as np
import pandas as pd


def engineer_inference_features(df: pd.DataFrame) -> pd.DataFrame:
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
