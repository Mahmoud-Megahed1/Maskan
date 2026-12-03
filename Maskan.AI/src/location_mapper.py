"""
Location mapping between Maskan's 68 standardized districts (egypt_cities_districts.json)
and the PropertyFinder Egypt 2026 dataset (city, town, district), with deterministic fallback.
"""

from dataclasses import dataclass

# Explicit curated mapping from Maskan's DistrictNameEn -> (csv_city, csv_town, csv_district)
# When csv_district is None, the model uses town-level representation; when csv_town is None, city-level.
EXPLICIT_DISTRICT_MAP: dict[str, tuple[str, str | None, str | None]] = {
    # Cairo
    "New Cairo - El Lotus": ("Cairo", "New Cairo City", "The 5th Settlement"),
    "New Cairo - El Narges": ("Cairo", "New Cairo City", "The 5th Settlement"),
    "New Cairo - El Banafsaj": ("Cairo", "New Cairo City", "The 1st Settlement"),
    "New Cairo - El Yasmine": ("Cairo", "New Cairo City", "The 1st Settlement"),
    "New Cairo - South Academy": ("Cairo", "New Cairo City", "The 5th Settlement"),
    "New Cairo - Choueifat & West Golf": ("Cairo", "New Cairo City", "The 5th Settlement"),
    "New Cairo - Beit El Watan": ("Cairo", "New Cairo City", "Beit El Watan"),
    "New Cairo - Al Andalus": ("Cairo", "New Cairo City", "Al Andalus"),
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
    "Zahraa El Maadi": ("Cairo", "Hay El Maadi", "Zahraa Al Maadi"),
    "Nasr City": ("Cairo", "Nasr City", "Nasr City"),
    "Heliopolis": ("Cairo", "Heliopolis", "Heliopolis"),
    "Mokattam": ("Cairo", "Mokattam", "El Hadaba El Wosta"),
    "Zamalek": ("Cairo", "Zamalek", "Zamalek"),
    # Giza
    "Sheikh Zayed - Residential Districts": ("Giza", "Sheikh Zayed City", "Sheikh Zayed Compounds"),
    "New Zayed": ("Giza", "Sheikh Zayed City", "New Zayed City"),
    "Compound Beverly Hills (SODIC)": ("Giza", "Sheikh Zayed City", "Beverly Hills"),
    "Compound Zayed Dunes": ("Giza", "Sheikh Zayed City", "Zayed Dunes"),
    "Compound Allegria (SODIC)": ("Giza", "Sheikh Zayed City", "Allegria"),
    "Compound Etapa Sheikh Zayed": ("Giza", "Sheikh Zayed City", "Etapa"),
    "6th of October - Districts 1 to 12": ("Giza", "6 October City", "6 October Compounds"),
    "6th of October - Northern Expansions": ("Giza", "6 October City", "Northern Expansions"),
    "6th of October - Green Belt": ("Giza", "6 October City", "Green Belt"),
    "Compound Palm Hills October": ("Giza", "6 October City", "Palm Hills"),
    "Compound Mountain View Chillout Park": ("Giza", "6 October City", "Mountain View Chillout Park"),
    "Hadayek Al Ahram": ("Giza", "Al Haram", "Hadayek Al Ahram"),
    "October Gardens": ("Giza", "Hadayek October", "Hadayek October"),
    "Dokki": ("Giza", "Dokki", "Dokki"),
    "Mohandessin": ("Giza", "Mohandessin", "Mohandessin"),
    "Agouza": ("Giza", "Agouza", "Agouza"),
    # Alexandria
    "Smouha": ("Alexandria", "Smouha", "Smouha"),
    "Kafr Abdo": ("Alexandria", "Kafr Abdo", "Kafr Abdo"),
    "Roushdy": ("Alexandria", "Roushdy", "Roushdy"),
    "Loran": ("Alexandria", "Loran", "Loran"),
    "Sidi Gaber": ("Alexandria", "Sidi Gaber", "Sidi Gaber"),
    "San Stefano & Glim": ("Alexandria", "San Stefano", "San Stefano"),
    "Miami & Sidi Bishr": ("Alexandria", "Sidi Bishr", "Sidi Bishr"),
    "Montazah & Mamoura": ("Alexandria", "Al Mamoura", "Al Mamoura"),
    "King Mariout": ("Alexandria", "King Mariout", "King Mariout"),
    # North Coast & Matrouh
    "New Alamein City & Towers": ("North Coast", "Al Alamein", "New Alamein"),
    "Sidi Abdel Rahman - Marassi & Amwaj": ("North Coast", "Sidi Abdel Rahman", "Marassi"),
    "Ras El Hekma": ("North Coast", "Ras Al Hekma", "Ras Al Hekma"),
    "Hacienda Bay & White": ("North Coast", "Sidi Abdel Rahman", "Hacienda Bay"),
    "Marina El Alamein": ("North Coast", "Marina", "Marina"),
    "Marsa Matrouh": ("Matrouh", "Marsa Matrouh", None),
    # Red Sea & South Sinai
    "El Gouna": ("Red Sea", "Hurghada", "El Gouna"),
    "Sahl Hasheesh": ("Red Sea", "Hurghada", "Sahl Hasheesh"),
    "Hurghada - Touristic Promenade": ("Red Sea", "Hurghada", "Al Mamsha El Seyahi"),
    "Soma Bay & Makadi": ("Red Sea", "Hurghada", "Makadi"),
    "Sharm El Sheikh": ("South Sainai", "Sharm El Sheikh", None),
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
    "damietta & dakahlia": "Unknown",
    "damietta": "Unknown",
    "dakahlia": "Unknown",
}


@dataclass
class ResolvedLocation:
    city: str
    town: str
    district: str
    match_level: str  # "district", "town", "city", or "fallback"


def resolve_location(
    city_input: str,
    district_input: str,
    known_cities: set[str],
    known_towns: set[str],
    known_districts: set[str],
) -> ResolvedLocation:
    """Resolve Maskan city/district names to dataset-aligned values with multi-level fallback."""
    dist_clean = (district_input or "").strip()
    city_clean = (city_input or "").strip()

    # 1. Exact curated mapping from Maskan's egypt_cities_districts.json
    if dist_clean in EXPLICIT_DISTRICT_MAP:
        c, t, d = EXPLICIT_DISTRICT_MAP[dist_clean]
        if d and d in known_districts:
            return ResolvedLocation(c, t or "Unknown", d, "district")
        if t and t in known_towns:
            return ResolvedLocation(c, t, "Unknown", "town")
        if c in known_cities:
            return ResolvedLocation(c, "Unknown", "Unknown", "city")

    # 2. Direct exact or safe substring match against known districts & towns
    dist_lower = dist_clean.lower()
    if dist_lower:
        for kd in known_districts:
            kd_l = kd.lower()
            if kd_l == dist_lower or (len(kd_l) >= 5 and len(dist_lower) >= 5 and (kd_l in dist_lower or dist_lower in kd_l)):
                return ResolvedLocation(
                    CITY_ALIAS_MAP.get(city_clean.lower(), city_clean or "Cairo"),
                    "Unknown",
                    kd,
                    "district",
                )
        for kt in known_towns:
            kt_l = kt.lower()
            if kt_l == dist_lower or (len(kt_l) >= 5 and len(dist_lower) >= 5 and (kt_l in dist_lower or dist_lower in kt_l)):
                return ResolvedLocation(
                    CITY_ALIAS_MAP.get(city_clean.lower(), city_clean or "Cairo"),
                    kt,
                    "Unknown",
                    "town",
                )

    # 3. City-level fallback
    mapped_city = CITY_ALIAS_MAP.get(city_clean.lower(), city_clean)
    if mapped_city in known_cities:
        return ResolvedLocation(mapped_city, "Unknown", "Unknown", "city")

    # 4. Global fallback (e.g. Damietta & Dakahlia or completely unseen location)
    return ResolvedLocation("Unknown", "Unknown", "Unknown", "fallback")
