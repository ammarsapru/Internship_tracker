"""
Rebuilds prisma/seed-data.json from the upstream internship-listing repos.

Usage:
    mkdir -p /tmp/internship-repos && cd /tmp/internship-repos
    git clone --depth 1 https://github.com/SimplifyJobs/Summer2026-Internships.git simplify
    git clone --depth 1 https://github.com/pittcsc/Summer2026-Internships.git pittcsc
    git clone --depth 1 https://github.com/vanshb03/Summer2026-Internships.git vansh
    git clone --depth 1 https://github.com/dreamworkhq/Tech-Internships-2027.git dreamworkhq
    cd /path/to/Internship_tracker
    python3 scripts/fetch-seed-data.py /tmp/internship-repos

Postings are deduped in two passes: first by exact application URL, then (for
repos like dreamworkhq that redirect through their own URLs) by a fuzzy
(company, normalized role, primary location) key, but only across different
repos - a single repo's own feed is trusted to already be internally unique.
Every repo a posting was found in is kept under sourceRepos for provenance;
sourceRepo is whichever repo was processed first (see REPOS order below).
"""

import json, re, sys

BASE = sys.argv[1] if len(sys.argv) > 1 else "/tmp/internship-repos"
OUT = "prisma/seed-data.json"

TARGET_TERMS = {"Summer 2027", "Fall 2026"}

CATEGORY_MAP = {
    "Software": "SOFTWARE",
    "Software Engineering": "SOFTWARE",
    "AI/ML/Data": "AI_ML_DATA",
    "Data Science, AI & Machine Learning": "AI_ML_DATA",
    "Hardware": "HARDWARE",
    "Hardware Engineering": "HARDWARE",
    "Product": "PRODUCT",
    "Product Management": "PRODUCT",
    "Quant": "QUANT",
    "Quantitative Finance": "QUANT",
}

SPONSORSHIP_MAP = {
    "Offers Sponsorship": "OFFERS_SPONSORSHIP",
    "Does Not Offer Sponsorship": "DOES_NOT_OFFER_SPONSORSHIP",
    "U.S. Citizenship is Required": "US_CITIZENSHIP_REQUIRED",
    "Other": "OTHER",
}

FAANG_PLUS = {
    "google", "meta", "amazon", "apple", "netflix", "microsoft", "nvidia",
    "tesla", "openai", "anthropic", "stripe", "uber", "airbnb", "salesforce",
    "adobe", "oracle", "palantir", "databricks", "snowflake", "linkedin",
}

CATEGORY_KEYWORDS = [
    (("hardware", "firmware", "electrical", "mechanical", "embedded", "fpga", "asic", "rf ", "vlsi", "civil engineer", "chassis"), "HARDWARE"),
    (("quant", "trading", "trader"), "QUANT"),
    (("product manager", "product management", "pm intern", "apm"), "PRODUCT"),
    (("machine learning", "data scien", "artificial intelligence", " ai ", "ml engineer", "ml intern", "research scien", "applied scien"), "AI_ML_DATA"),
    (("software", "swe", "backend", "frontend", "full stack", "full-stack", "developer", "engineer", "programmer"), "SOFTWARE"),
]

def guess_category(title: str) -> str:
    t = f" {title.lower()} "
    for keywords, cat in CATEGORY_KEYWORDS:
        if any(k in t for k in keywords):
            return cat
    return "OTHER"

GEOCODE = {
    "palo alto, ca": (37.4419, -122.1430), "nyc": (40.7128, -74.0060),
    "new york, ny": (40.7128, -74.0060), "sf": (37.7749, -122.4194),
    "san francisco, ca": (37.7749, -122.4194), "chicago, il": (41.8781, -87.6298),
    "london, uk": (51.5072, -0.1276), "austin, tx": (30.2672, -97.7431),
    "san jose, ca": (37.3382, -121.8863), "toronto, on": (43.6532, -79.3832),
    "remote in usa": (39.8283, -98.5795), "houston, tx": (29.7604, -95.3698),
    "ottawa, on": (45.4215, -75.6972), "vancouver, bc": (49.2827, -123.1207),
    "seattle, wa": (47.6062, -122.3321), "atlanta, ga": (33.7490, -84.3880),
    "bellevue, wa": (47.6101, -122.2015), "dallas, tx": (32.7767, -96.7970),
    "fremont, ca": (37.5485, -121.9886), "sunnyvale, ca": (37.3688, -122.0363),
    "irvine, ca": (33.6846, -117.8265), "santa clara, ca": (37.3541, -121.9552),
    "redmond, wa": (47.6740, -122.1215), "boston, ma": (42.3601, -71.0589),
    "ardmore, pa": (40.0068, -75.2894), "cambridge, ma": (42.3736, -71.1097),
    "san bruno, ca": (37.6305, -122.4111), "la": (34.0522, -118.2437),
    "los angeles, ca": (34.0522, -118.2437),
    "arlington, va": (38.8816, -77.0910), "washington, dc": (38.9072, -77.0369),
    "mississauga, on": (43.5890, -79.6441), "remote in canada": (56.1304, -106.3468),
    "menlo park, ca": (37.4530, -122.1817), "miami, fl": (25.7617, -80.1918),
    "montreal, qc": (45.5019, -73.5674), "kitchener, on": (43.4516, -80.4925),
    "mountain view, ca": (37.3861, -122.0839), "stamford, ct": (41.0534, -73.5387),
    "cincinnati, oh": (39.1031, -84.5120), "charlotte, nc": (35.2271, -80.8431),
    "philadelphia, pa": (39.9526, -75.1652), "golden, co": (39.7555, -105.2211),
    "paris, france": (48.8566, 2.3522), "newark, nj": (40.7357, -74.1724),
    "pittsburgh, pa": (40.4406, -79.9959), "state college, pa": (40.7934, -77.8600),
    "el segundo, ca": (33.9192, -118.4165), "reston, va": (38.9586, -77.3570),
    "san diego, ca": (32.7157, -117.1611), "san mateo, ca": (37.5630, -122.3255),
    "united states": (39.8283, -98.5795), "canada": (56.1304, -106.3468),
    "edmonton, ab": (53.5461, -113.4938), "markham, il": (41.0000, -87.9000),
    "minneapolis, mn": (44.9778, -93.2650), "denver, co": (39.7392, -104.9903),
    "milwaukee, wi": (43.0389, -87.9065), "west athens, ca": (33.9339, -118.3009),
    "munich, germany": (48.1351, 11.5820), "rochester, ny": (43.1566, -77.6088),
    "fort wayne, in": (41.0793, -85.1394), "draper, ut": (40.5247, -111.8638),
    "burnaby, bc": (49.2488, -122.9805), "bristol, uk": (51.4545, -2.5879),
    "scottsdale, az": (33.4942, -111.9261), "burlington, ma": (42.5048, -71.1956),
    "livermore, ca": (37.6819, -121.7680), "richmond, va": (37.5407, -77.4360),
    "surrey, bc": (49.1913, -122.8490), "tampa, fl": (27.9506, -82.4572),
    "greenwich, ct": (41.0262, -73.6282), "san carlos, ca": (37.5072, -122.2605),
    "cambridge, on": (43.3616, -80.3144), "kansas city, mo": (39.0997, -94.5786),
    "california": (36.7783, -119.4179), "st. louis, mo": (38.6270, -90.1994),
    "alpharetta, ga": (34.0754, -84.2941), "columbus, oh": (39.9612, -82.9988),
    "santa cruz, ca": (36.9741, -122.0308), "greensboro, nc": (36.0726, -79.7920),
    "jupiter, fl": (26.9342, -80.0942), "madison, wi": (43.0731, -89.4012),
    "boise, id": (43.6150, -116.2023), "long island, ny": (40.7891, -73.1350),
    "vancouver, wa": (45.6387, -122.6615),
    "kirkland, wa": (47.6769, -122.2059), "boulder, co": (40.0150, -105.2705),
    "portland, or": (45.5152, -122.6784), "raleigh, nc": (35.7796, -78.6382),
    "durham, nc": (35.9940, -78.8986), "redwood city, ca": (37.4852, -122.2364),
    "goleta, ca": (34.4358, -119.8276), "south san francisco, ca": (37.6547, -122.4077),
    "remote, us": (39.8283, -98.5795),
    "burlingame, ca": (37.5779, -122.3450), "findlay, oh": (41.0442, -83.6499),
    "somerville, ma": (42.3876, -71.0995), "long beach, ca": (33.7701, -118.1937),
    "spartanburg, sc": (34.9496, -81.9320), "kanata, on": (45.3088, -75.8973),
    "calgary, ab": (51.0447, -114.0719), "hawthorne, ca": (33.9164, -118.3526),
    "anaheim, ca": (33.8366, -117.9143), "glendale, ca": (34.1425, -118.2551),
    "oakville, on": (43.4675, -79.6877), "burlington, on": (43.3255, -79.7990),
    "huntington beach, ca": (33.6603, -117.9992), "chandler, az": (33.3062, -111.8413),
    "richmond, bc": (49.1666, -123.1336), "albuquerque, nm": (35.0844, -106.6504),
    "edinburgh, uk": (55.9533, -3.1883), "chicago": (41.8781, -87.6298),
    "new york": (40.7128, -74.0060), "san francisco": (37.7749, -122.4194),
}

STATE_ABBR = {
    "alabama": "al", "alaska": "ak", "arizona": "az", "arkansas": "ar",
    "california": "ca", "colorado": "co", "connecticut": "ct", "delaware": "de",
    "florida": "fl", "georgia": "ga", "hawaii": "hi", "idaho": "id",
    "illinois": "il", "indiana": "in", "iowa": "ia", "kansas": "ks",
    "kentucky": "ky", "louisiana": "la", "maine": "me", "maryland": "md",
    "massachusetts": "ma", "michigan": "mi", "minnesota": "mn",
    "mississippi": "ms", "missouri": "mo", "montana": "mt", "nebraska": "ne",
    "nevada": "nv", "new hampshire": "nh", "new jersey": "nj",
    "new mexico": "nm", "new york": "ny", "north carolina": "nc",
    "north dakota": "nd", "ohio": "oh", "oklahoma": "ok", "oregon": "or",
    "pennsylvania": "pa", "rhode island": "ri", "south carolina": "sc",
    "south dakota": "sd", "tennessee": "tn", "texas": "tx", "utah": "ut",
    "vermont": "vt", "virginia": "va", "washington": "wa",
    "west virginia": "wv", "wisconsin": "wi", "wyoming": "wy",
    "district of columbia": "dc",
}

def normalize_location_text(raw: str) -> str:
    key = raw.strip().lower()
    for suffix in (", usa", ", united states", ", us", ", canada"):
        if key.endswith(suffix):
            key = key[: -len(suffix)]
    parts = [p.strip() for p in key.split(",")]
    if len(parts) >= 2 and parts[1] in STATE_ABBR:
        parts[1] = STATE_ABBR[parts[1]]
    return ", ".join(parts)


def geocode(loc):
    key = normalize_location_text(loc)
    if key in GEOCODE:
        return GEOCODE[key]
    parts = key.split(",")
    if len(parts) > 1:
        city_state = ",".join(parts[:2]).strip()
        if city_state in GEOCODE:
            return GEOCODE[city_state]
    if parts and parts[0].strip() in GEOCODE:
        return GEOCODE[parts[0].strip()]
    return None


def normalize_url(url: str) -> str:
    return url.strip().lower().rstrip("/").split("?")[0].split("#")[0]


def normalize_company(name: str) -> str:
    t = name.lower()
    t = re.sub(r"[^a-z0-9 ]", " ", t)
    for suffix in (" inc", " llc", " corp", " corporation", " ltd", " co"):
        if t.endswith(suffix):
            t = t[: -len(suffix)]
    return re.sub(r"\s+", " ", t).strip()


def normalize_role(title: str) -> str:
    t = title.lower()
    t = re.sub(r"\(.*?\)", " ", t)
    t = re.sub(r"\b(19|20)\d{2}\b", " ", t)
    t = re.sub(r"[^a-z0-9 ]", " ", t)
    t = re.sub(r"\s+", " ", t).strip()
    return t


def build_row(company, title, locations, url, company_url, category, sponsorship,
              terms, degrees, date_posted):
    primary = locations[0] if locations else "Remote / Unspecified"
    coords = geocode(primary)
    if coords is None:
        for loc in locations[1:]:
            coords = geocode(loc)
            if coords:
                primary = loc
                break

    requires_grad = bool(degrees) and "Bachelor's" not in degrees
    if not degrees:
        title_lower = title.lower()
        requires_grad = "phd" in title_lower or ("master" in title_lower and "bachelor" not in title_lower)

    school_terms = {"Fall 2026", "Spring 2026", "Winter 2026", "Fall 2027", "Spring 2027", "Winter 2027"}
    is_part_time = any(t in school_terms for t in terms) and "Summer 2027" not in terms

    company_key = re.sub(r"[^a-z0-9]", "", company.lower())
    is_faang = any(f in company_key for f in FAANG_PLUS)

    return {
        "company": company,
        "role": title,
        "locations": locations or ["Remote / Unspecified"],
        "url": url,
        "companyUrl": company_url or None,
        "category": category,
        "sponsorship": sponsorship,
        "terms": terms,
        "isPartTime": is_part_time,
        "degrees": degrees,
        "isFaang": is_faang,
        "requiresGrad": requires_grad,
        "active": True,
        "datePosted": date_posted,
        "lat": coords[0] if coords else None,
        "lng": coords[1] if coords else None,
        "locationLabel": primary if coords else None,
    }


merged = {}        # normalized url -> row
by_secondary = {}  # (company, role, location) -> (normalized url, owning repo)
order = []


def try_add(repo_name, row):
    url_key = normalize_url(row["url"])
    if url_key in merged:
        if repo_name not in merged[url_key]["_sourceRepos"]:
            merged[url_key]["_sourceRepos"].append(repo_name)
        return "url_dupe"

    sec_key = (
        normalize_company(row["company"]),
        normalize_role(row["role"]),
        (row["locations"][0] if row["locations"] else "").lower(),
    )
    existing = by_secondary.get(sec_key)
    # Only treat as a fuzzy duplicate when it comes from a *different* repo than
    # the one that first claimed this (company, role, location) triple - within
    # a single repo's own feed, matching metadata usually means genuinely
    # distinct reqs (e.g. the same title opened across several teams), and the
    # source repos already dedupe their own listings upstream.
    if existing and existing[1] != repo_name:
        existing_url_key = existing[0]
        if repo_name not in merged[existing_url_key]["_sourceRepos"]:
            merged[existing_url_key]["_sourceRepos"].append(repo_name)
        return "fuzzy_dupe"

    row["_sourceRepos"] = [repo_name]
    merged[url_key] = row
    if not existing:
        by_secondary[sec_key] = (url_key, repo_name)
    order.append(url_key)
    return "added"


# --- SimplifyJobs & pittcsc (identical schema) ---
def load_simplify_style(repo_name, path):
    added = dupe = 0
    with open(path) as f:
        data = json.load(f)
    for d in data:
        if not d.get("active") or not d.get("is_visible", True):
            continue
        url = d.get("url", "")
        if not url:
            continue
        terms = [t for t in d.get("terms", []) if t in TARGET_TERMS]
        if not terms:
            continue
        row = build_row(
            company=d.get("company_name", "Unknown"),
            title=d.get("title", "Internship"),
            locations=d.get("locations", []),
            url=url,
            company_url=d.get("company_url"),
            category=CATEGORY_MAP.get(d.get("category"), "OTHER"),
            sponsorship=SPONSORSHIP_MAP.get(d.get("sponsorship"), "OTHER"),
            terms=terms,
            degrees=d.get("degrees", []) or [],
            date_posted=d.get("date_posted"),
        )
        result = try_add(repo_name, row)
        if result == "added":
            added += 1
        else:
            dupe += 1
    print(f"{repo_name}: +{added} new, {dupe} duplicate of existing")


load_simplify_style("SimplifyJobs/Summer2026-Internships", f"{BASE}/simplify/.github/scripts/listings.json")
load_simplify_style("pittcsc/Summer2026-Internships", f"{BASE}/pittcsc/.github/scripts/listings.json")

# --- vanshb03 (season string, no year, no category) ---
def load_vansh():
    repo_name = "vanshb03/Summer2026-Internships"
    added = dupe = 0
    with open(f"{BASE}/vansh/.github/scripts/listings.json") as f:
        data = json.load(f)
    for d in data:
        if not d.get("active") or not d.get("is_visible", True):
            continue
        url = d.get("url", "")
        if not url or d.get("season") != "Fall":
            continue
        row = build_row(
            company=d.get("company_name", "Unknown"),
            title=d.get("title", "Internship"),
            locations=d.get("locations", []),
            url=url,
            company_url=d.get("company_url"),
            category=guess_category(d.get("title", "")),
            sponsorship=SPONSORSHIP_MAP.get(d.get("sponsorship"), "OTHER"),
            terms=["Fall 2026"],
            degrees=[],
            date_posted=d.get("date_posted"),
        )
        result = try_add(repo_name, row)
        if result == "added":
            added += 1
        else:
            dupe += 1
    print(f"{repo_name}: +{added} new, {dupe} duplicate of existing")


load_vansh()


# --- dreamworkhq (aggregator site export, single location string, title-based term detection) ---
def parse_dreamworkhq_locations(loc_str: str):
    tokens = [t.strip() for t in loc_str.split(",") if t.strip()]
    if len(tokens) > 3 and len(tokens) % 3 == 0:
        return [f"{tokens[i]}, {tokens[i+1]}" for i in range(0, len(tokens), 3)]
    return [loc_str]


def load_dreamworkhq():
    repo_name = "dreamworkhq/Tech-Internships-2027"
    added = dupe = skipped = 0
    with open(f"{BASE}/dreamworkhq/data/listings.json") as f:
        payload = json.load(f)
    for d in payload.get("listings", []):
        title = d.get("title", "")
        if "intern" not in title.lower():
            skipped += 1
            continue
        terms = []
        if re.search(r"fall\s*2026", title, re.I):
            terms.append("Fall 2026")
        if re.search(r"2027", title):
            terms.append("Summer 2027")
        if not terms:
            skipped += 1
            continue
        url = d.get("url", "")
        if not url:
            continue
        locations = parse_dreamworkhq_locations(d.get("location", ""))
        date_posted = None
        if d.get("postedAt"):
            import datetime
            date_posted = int(datetime.datetime.fromisoformat(d["postedAt"].replace("Z", "+00:00")).timestamp())
        elif d.get("firstIndexedAt"):
            import datetime
            date_posted = int(datetime.datetime.fromisoformat(d["firstIndexedAt"].replace("Z", "+00:00")).timestamp())

        row = build_row(
            company=d.get("company", "Unknown"),
            title=title,
            locations=locations,
            url=url,
            company_url=None,
            category=guess_category(title),
            sponsorship="OTHER",
            terms=terms,
            degrees=[],
            date_posted=date_posted,
        )
        result = try_add(repo_name, row)
        if result == "added":
            added += 1
        else:
            dupe += 1
    print(f"{repo_name}: +{added} new, {dupe} duplicate of existing, {skipped} skipped (not a target-term internship)")


load_dreamworkhq()

rows = [merged[k] for k in order]
for row in rows:
    row["sourceRepo"] = row["_sourceRepos"][0]
    row["sourceRepos"] = row["_sourceRepos"]
    del row["_sourceRepos"]

rows.sort(key=lambda x: x["datePosted"] or 0, reverse=True)

with open(OUT, "w") as f:
    json.dump(rows, f, indent=2)

geocoded = sum(1 for o in rows if o["lat"] is not None)
cross_posted = sum(1 for o in rows if len(o["sourceRepos"]) > 1)
print(f"\nWrote {len(rows)} listings ({geocoded} geocoded, {cross_posted} cross-posted across repos) to {OUT}")
