from dataclasses import dataclass
import json
from pathlib import Path

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "egypt_cities_districts.json"

EXPLICIT_DISTRICT_MAP: dict[str, tuple[str, str | None, str | None]] = {
    "New Cairo - El Lotus": ("Cairo", "New Cairo City", "The 5th Settlement"),
    "New Cairo - El Narges": ("Cairo", "New Cairo City", "The 5th Settlement"),
    "New Cairo - El Banafsaj": ("Cairo", "New Cairo City", "The 1st Settlement"),
    "New Cairo - El Yasmine": ("Cairo", "New Cairo City", "The 1st Settlement"),
    "New Cairo - South Academy": ("Cairo", "New Cairo City", "The 5th Settlement"),
    "New Cairo - Choueifat & West Golf": ("Cairo", "New Cairo City", "The 5th Settlement"),
    "New Cairo - Beit El Watan": ("Cairo", "New Cairo City", "Beit El Watan"),
    "New Cairo - Al Andalus": ("Cairo", "New Cairo City", "Al Andalus District"),
    "New Cairo - Investors Area": ("Cairo", "New Cairo City", "North Investors Area"),
    "Compound Mivida (Emaar)": ("Cairo", "New Cairo City", "Mivida"),
    "Compound Hyde Park New Cairo": ("Cairo", "New Cairo City", "Hyde Park"),
    "Compound Palm Hills New Cairo": ("Cairo", "New Cairo City", "Palm Hills New Cairo"),
    "Compound Mountain View iCity": ("Cairo", "New Cairo City", "Mountain View iCity"),
    "Compound Villette (SODIC)": ("Cairo", "New Cairo City", "Villette"),
    "Compound Eastown": ("Cairo", "New Cairo City", "Eastown"),
    "Al Rehab City": ("Cairo", "New Cairo City", "Al Rehab"),
    "Madinaty": ("Cairo", "Madinaty", "Madinaty"),
    "Mostakbal City": ("Cairo", "Mostakbal City - Future City", "Mostakbal City Compounds"),
    "El Shorouk City": ("Cairo", "Shorouk City", "El Shorouk Compounds"),
    "New Capital - R3": ("Cairo", "New Capital City", "R3"),
    "New Capital - R7": ("Cairo", "New Capital City", "R7"),
    "New Capital - R8": ("Cairo", "New Capital City", "R8"),
    "Maadi - Degla & Sarayat": ("Cairo", "Hay El Maadi", "Sarayat Al Maadi"),
    "Zahraa El Maadi": ("Cairo", "Hay El Maadi", "Zahraa El Maadi"),
    "Nasr City": ("Cairo", "Nasr City", "Nasr City"),
    "Heliopolis": ("Cairo", "Heliopolis - Masr El Gedida", None),
    "Mokattam": ("Cairo", "Mokattam", "Al Hadaba Al Wosta"),
    "Zamalek": ("Cairo", "Zamalek", "Zamalek"),
    "Sheikh Zayed - Residential Districts": ("Giza", "Sheikh Zayed City", "Sheikh Zayed Compounds"),
    "New Zayed": ("Giza", "Sheikh Zayed City", "New Zayed City"),
    "Compound Beverly Hills (SODIC)": ("Giza", "Sheikh Zayed City", "Beverly Hills"),
    "Compound Zayed Dunes": ("Giza", "Sheikh Zayed City", "Zayed Dunes"),
    "Compound Allegria (SODIC)": ("Giza", "Sheikh Zayed City", "Allegria"),
    "Compound Etapa Sheikh Zayed": ("Giza", "Sheikh Zayed City", "Etapa"),
    "6th of October - Districts 1 to 12": ("Giza", "6 October City", "6 October Compounds"),
    "6th of October - Northern Expansions": ("Giza", "6 October City", "Northern Expansions"),
    "6th of October - Green Belt": ("Giza", "6 October City", "Green Belt"),
    "Compound Palm Hills October": ("Giza", "6 October City", "6 October Compounds"),
    "Compound Mountain View Chillout Park": ("Giza", "6 October City", "Mountain View Chillout Park"),
    "Hadayek Al Ahram": ("Giza", "Hadayek El Ahram", None),
    "October Gardens": ("Giza", "6 October City", "Hadayek October"),
    "Dokki": ("Giza", "Dokki", "Dokki"),
    "Mohandessin": ("Giza", "Mohandessin", "Mohandessin"),
    "Agouza": ("Giza", "Al Agouza", None),
    "Smouha": ("Alexandria", "Hay Sharq", "Smouha"),
    "Kafr Abdo": ("Alexandria", "Kafr Abdo", "Kafr Abdo"),
    "Roushdy": ("Alexandria", "Hay Sharq", "Roushdy"),
    "Loran": ("Alexandria", "Hay Sharq", "Laurent"),
    "Sidi Gaber": ("Alexandria", "Hay Sharq", "Sidi Gaber"),
    "San Stefano & Glim": ("Alexandria", "Hay Sharq", "San Stefano"),
    "Miami & Sidi Bishr": ("Alexandria", "Hay Awal El Montazah", "Sidi Beshr"),
    "Montazah & Mamoura": ("Alexandria", "Al Mamoura", "Al Mamoura"),
    "King Mariout": ("Alexandria", "Hay Al Amereyah", "King Mariout"),
    "New Alamein City & Towers": ("North Coast", "Al Alamein", "New Alamein City"),
    "Sidi Abdel Rahman - Marassi & Amwaj": ("North Coast", "Sidi Abdel Rahman", "Marassi"),
    "Ras El Hekma": ("North Coast", "Ras Al Hekma", "Ras Al Hekma"),
    "Hacienda Bay & White": ("North Coast", "Sidi Abdel Rahman", "Hacienda Bay"),
    "Marina El Alamein": ("North Coast", "Al Alamein", "Marina"),
    "Marsa Matrouh": ("Matrouh", "Marsa Matrouh", None),
    "El Gouna": ("Red Sea", "Hurghada", "El Gouna"),
    "Sahl Hasheesh": ("Red Sea", "Hurghada", "Sahl Hasheesh"),
    "Hurghada - Touristic Promenade": ("Red Sea", "Hurghada", "Al Mamsha El Seyahi"),
    "Soma Bay & Makadi": ("Red Sea", "Hurghada", "Makadi"),
    "Sharm El Sheikh": ("South Sainai", "Sharm El Sheikh", None),
    "New Damietta City": ("Demyat", "New Damietta", None),
    "Ras El Bar City": ("Demyat", None, None),
    "New Mansoura City": ("Al Daqahlya", "New Mansoura", None),
    "Mansoura - University Area": ("Al Daqahlya", None, None),
}

EXPLICIT_DISTRICT_MAP_LOWER: dict[str, tuple[str, str | None, str | None]] = {
    k.lower(): v for k, v in EXPLICIT_DISTRICT_MAP.items()
}

CITY_ALIAS_MAP: dict[str, str] = {
    "cairo": "Cairo",
    "giza": "Giza",
    "alexandria": "Alexandria",
    "north coast & matrouh": "North Coast",
    "north coast": "North Coast",
    "matrouh": "Matrouh",
    "red sea & south sinai": "Red Sea",
    "red sea": "Red Sea",
    "south sinai": "South Sainai",
    "south sainai": "South Sainai",
    "damietta & dakahlia": "Demyat",
    "damietta": "Demyat",
    "demyat": "Demyat",
    "dakahlia": "Al Daqahlya",
    "al daqahlya": "Al Daqahlya",
}


def _load_arabic_lookups() -> tuple[dict[str, str], dict[str, str]]:
    city_map: dict[str, str] = {}
    dist_map: dict[str, str] = {}
    if DATA_PATH.exists():
        raw = json.loads(DATA_PATH.read_text(encoding="utf-8"))
        for city_obj in raw:
            c_ar = (city_obj.get("CityNameAr") or "").strip()
            c_en = (city_obj.get("CityNameEn") or "").strip()
            if c_ar and c_en:
                city_map[c_ar.lower()] = c_en
            for d_obj in city_obj.get("Districts", []):
                d_ar = (d_obj.get("DistrictNameAr") or "").strip()
                d_en = (d_obj.get("DistrictNameEn") or "").strip()
                if d_ar and d_en:
                    dist_map[d_ar.lower()] = d_en
    return city_map, dist_map


ARABIC_CITY_TO_EN, ARABIC_DISTRICT_TO_EN = _load_arabic_lookups()


@dataclass
class ResolvedLocation:
    city: str
    town: str
    district: str
    match_level: str


def resolve_location(
    city_input: str,
    district_input: str,
    known_cities: set[str],
    known_towns: set[str],
    known_districts: set[str],
) -> ResolvedLocation:
    dist_clean = (district_input or "").strip()
    city_clean = (city_input or "").strip()

    if city_clean.lower() in ARABIC_CITY_TO_EN:
        city_clean = ARABIC_CITY_TO_EN[city_clean.lower()]
    if dist_clean.lower() in ARABIC_DISTRICT_TO_EN:
        dist_clean = ARABIC_DISTRICT_TO_EN[dist_clean.lower()]
    elif dist_clean.lower() in ARABIC_CITY_TO_EN:
        dist_clean = ARABIC_CITY_TO_EN[dist_clean.lower()]

    mapped_city = CITY_ALIAS_MAP.get(city_clean.lower(), city_clean)
    city_if_known = mapped_city if mapped_city in known_cities else "Unknown"

    dist_lower = dist_clean.lower()
    if dist_lower in EXPLICIT_DISTRICT_MAP_LOWER:
        c, t, d = EXPLICIT_DISTRICT_MAP_LOWER[dist_lower]
        safe_town = t if (t and t in known_towns) else "Unknown"
        if d and d in known_districts:
            return ResolvedLocation(c, safe_town, d, "district")
        if safe_town != "Unknown":
            return ResolvedLocation(c, safe_town, "Unknown", "town")
        if c in known_cities:
            return ResolvedLocation(c, "Unknown", "Unknown", "city")

    if dist_lower in CITY_ALIAS_MAP:
        c_from_dist = CITY_ALIAS_MAP[dist_lower]
        if c_from_dist in known_cities:
            return ResolvedLocation(c_from_dist, "Unknown", "Unknown", "city")

    if dist_lower:
        sorted_districts = sorted(known_districts, key=lambda x: (-len(x), x))
        sorted_towns = sorted(known_towns, key=lambda x: (-len(x), x))

        for kd in sorted_districts:
            if kd.lower() == dist_lower:
                return ResolvedLocation(
                    city_if_known if city_if_known != "Unknown" else "Cairo",
                    "Unknown",
                    kd,
                    "district",
                )

        for kt in sorted_towns:
            if kt.lower() == dist_lower:
                return ResolvedLocation(
                    city_if_known if city_if_known != "Unknown" else "Cairo",
                    kt,
                    "Unknown",
                    "town",
                )

        if len(dist_lower) >= 5:
            for kd in sorted_districts:
                kd_l = kd.lower()
                if len(kd_l) >= 5 and (kd_l in dist_lower or dist_lower in kd_l):
                    return ResolvedLocation(
                        city_if_known if city_if_known != "Unknown" else "Cairo",
                        "Unknown",
                        kd,
                        "district",
                    )

            for kt in sorted_towns:
                kt_l = kt.lower()
                if len(kt_l) >= 5 and (kt_l in dist_lower or dist_lower in kt_l):
                    return ResolvedLocation(
                        city_if_known if city_if_known != "Unknown" else "Cairo",
                        kt,
                        "Unknown",
                        "town",
                    )

    if city_if_known != "Unknown":
        return ResolvedLocation(city_if_known, "Unknown", "Unknown", "city")

    return ResolvedLocation("Unknown", "Unknown", "Unknown", "fallback")
