"""
Runs a live job search via python-jobspy (https://github.com/speedyapply/JobSpy)
and prints normalized JSON to stdout, one object per posting, shaped to match
the app's Internship model.

Install: pip install -r scripts/requirements.txt

Usage: params come in as a single JSON object on stdin, e.g.
  echo '{"site_name": ["linkedin","indeed"], "search_term": "software engineer intern",
         "location": "United States", "results_wanted": 20, "is_remote": false,
         "job_type": "internship", "hours_old": 72}' | python3 scripts/jobspy_search.py

Only reads/searches public job board listings - no login, no scraping of
authenticated pages, no form submission. Read-only data retrieval.
"""

import json
import re
import sys

import pandas as pd
from jobspy import scrape_jobs

CATEGORY_KEYWORDS = [
    (("hardware", "firmware", "electrical", "mechanical", "embedded", "fpga", "asic", "vlsi", "civil engineer", "chassis"), "HARDWARE"),
    (("quant", "trading", "trader"), "QUANT"),
    (("product manager", "product management", "pm intern", "apm"), "PRODUCT"),
    (("machine learning", "data scien", "artificial intelligence", " ai ", "ml engineer", "ml intern", "research scien", "applied scien"), "AI_ML_DATA"),
    (("software", "swe", "backend", "frontend", "full stack", "full-stack", "developer", "engineer", "programmer"), "SOFTWARE"),
]

FAANG_PLUS = {
    "google", "meta", "amazon", "apple", "netflix", "microsoft", "nvidia",
    "tesla", "openai", "anthropic", "stripe", "uber", "airbnb", "salesforce",
    "adobe", "oracle", "palantir", "databricks", "snowflake", "linkedin",
}

# City-level lookup (kept in sync with scripts/fetch-seed-data.py's table for
# the common tech hubs), plus US state / country centers as a coarser
# fallback so far more JobSpy results end up plottable on the map than a
# small curated city list alone would cover.
GEOCODE = {
    "palo alto, ca": (37.4419, -122.1430), "new york, ny": (40.7128, -74.0060),
    "san francisco, ca": (37.7749, -122.4194), "chicago, il": (41.8781, -87.6298),
    "london, uk": (51.5072, -0.1276), "austin, tx": (30.2672, -97.7431),
    "san jose, ca": (37.3382, -121.8863), "toronto, on": (43.6532, -79.3832),
    "houston, tx": (29.7604, -95.3698), "seattle, wa": (47.6062, -122.3321),
    "atlanta, ga": (33.7490, -84.3880), "bellevue, wa": (47.6101, -122.2015),
    "dallas, tx": (32.7767, -96.7970), "boston, ma": (42.3601, -71.0589),
    "los angeles, ca": (34.0522, -118.2437), "washington, dc": (38.9072, -77.0369),
    "miami, fl": (25.7617, -80.1918), "mountain view, ca": (37.3861, -122.0839),
    "denver, co": (39.7392, -104.9903), "remote, us": (39.8283, -98.5795),
}

US_STATE_CENTERS = {
    "al": (32.8, -86.8), "ak": (64.2, -149.5), "az": (34.2, -111.7), "ar": (34.9, -92.4),
    "ca": (37.2, -119.7), "co": (39.0, -105.5), "ct": (41.6, -72.7), "de": (39.0, -75.5),
    "fl": (28.6, -82.4), "ga": (32.6, -83.4), "hi": (20.3, -156.4), "id": (44.2, -114.5),
    "il": (40.0, -89.2), "in": (39.9, -86.3), "ia": (42.0, -93.5), "ks": (38.5, -98.4),
    "ky": (37.5, -85.3), "la": (31.2, -91.9), "me": (45.4, -69.2), "md": (39.0, -76.7),
    "ma": (42.3, -71.8), "mi": (44.3, -85.6), "mn": (46.3, -94.3), "ms": (32.7, -89.7),
    "mo": (38.5, -92.5), "mt": (47.0, -109.6), "ne": (41.5, -99.8), "nv": (39.3, -116.6),
    "nh": (43.7, -71.6), "nj": (40.1, -74.7), "nm": (34.4, -106.1), "ny": (42.9, -75.5),
    "nc": (35.6, -79.4), "nd": (47.5, -99.8), "oh": (40.3, -82.8), "ok": (35.6, -97.5),
    "or": (44.0, -120.6), "pa": (40.9, -77.8), "ri": (41.7, -71.5), "sc": (33.9, -80.9),
    "sd": (44.5, -100.2), "tn": (35.9, -86.4), "tx": (31.5, -99.3), "ut": (39.3, -111.7),
    "vt": (44.0, -72.7), "va": (37.5, -78.9), "wa": (47.4, -120.5), "wv": (38.6, -80.6),
    "wi": (44.6, -89.9), "wy": (43.0, -107.5), "dc": (38.9, -77.0),
}

COUNTRY_CENTERS = {
    "united states": (39.8283, -98.5795), "usa": (39.8283, -98.5795), "us": (39.8283, -98.5795),
    "canada": (56.1304, -106.3468), "united kingdom": (54.0, -2.0), "uk": (54.0, -2.0),
    "germany": (51.2, 10.4), "france": (46.6, 2.2), "india": (22.0, 79.0),
    "australia": (-25.0, 133.0), "ireland": (53.1, -8.2), "netherlands": (52.1, 5.3),
}


def guess_category(title: str) -> str:
    t = f" {title.lower()} "
    for keywords, cat in CATEGORY_KEYWORDS:
        if any(k in t for k in keywords):
            return cat
    return "OTHER"


def guess_terms(title: str, description: str) -> list[str]:
    text = f"{title} {description or ''}"
    terms = []
    if re.search(r"fall\s*2026", text, re.I):
        terms.append("Fall 2026")
    if re.search(r"summer\s*2027", text, re.I):
        terms.append("Summer 2027")
    return terms


def geocode(location: str):
    if not location:
        return None
    key = location.strip().lower()
    for suffix in (", usa", ", united states", ", us"):
        if key.endswith(suffix):
            key = key[: -len(suffix)]
    if key in GEOCODE:
        return GEOCODE[key]
    parts = [p.strip() for p in key.split(",")]
    if len(parts) >= 2 and parts[1] in US_STATE_CENTERS:
        return US_STATE_CENTERS[parts[1]]
    if parts[0] in COUNTRY_CENTERS:
        return COUNTRY_CENTERS[parts[0]]
    if key in COUNTRY_CENTERS:
        return COUNTRY_CENTERS[key]
    return None


def clean_description(text: str) -> str:
    # JobSpy emits markdown with backslash-escaped punctuation (e.g. "AI\-powered");
    # unescape it for plain display and so it reads cleanly in generation prompts.
    return re.sub(r"\\([\-+*_`.!()\[\]#])", r"\1", text)


def clean(v):
    # pandas represents missing values as NaN, which is a *float* and (unlike
    # None/"") is truthy - "x or fallback" doesn't catch it, so every field
    # pulled off a DataFrame row has to be run through this before use.
    if v is None or (isinstance(v, float) and pd.isna(v)):
        return None
    return v


def row_to_internship(row: dict) -> dict:
    title = clean(row.get("title")) or "Untitled role"
    company = clean(row.get("company")) or "Unknown"
    description = clean_description(clean(row.get("description")) or "")
    location = clean(row.get("location")) or ""
    site = clean(row.get("site")) or "jobspy"
    source = f"jobspy:{site}"

    company_key = re.sub(r"[^a-z0-9]", "", company.lower())
    is_faang = any(f in company_key for f in FAANG_PLUS)

    date_posted = row.get("date_posted")
    date_posted_epoch = None
    if date_posted and not pd.isna(date_posted):
        try:
            date_posted_epoch = int(pd.Timestamp(date_posted).timestamp())
        except Exception:
            date_posted_epoch = None

    coords = geocode(location)
    terms = guess_terms(title, description)

    return {
        "company": company,
        "role": title,
        "locations": [location] if location else ["Remote / Unspecified"],
        "url": clean(row.get("job_url_direct")) or clean(row.get("job_url")),
        "jobUrlDirect": clean(row.get("job_url_direct")),
        "companyUrl": clean(row.get("company_url")),
        "category": guess_category(title),
        "sponsorship": "OTHER",
        "terms": terms,
        "isPartTime": bool(terms) and "Summer 2027" not in terms,
        "degrees": [],
        "isFaang": is_faang,
        "requiresGrad": False,
        "active": True,
        "datePosted": date_posted_epoch,
        "sourceRepo": source,
        "salaryMin": clean(row.get("min_amount")),
        "salaryMax": clean(row.get("max_amount")),
        "salaryCurrency": clean(row.get("currency")),
        "salaryInterval": clean(row.get("interval")),
        "description": description,
        "lat": coords[0] if coords else None,
        "lng": coords[1] if coords else None,
        "locationLabel": location if coords else None,
    }


def main():
    raw = sys.stdin.read()
    params = json.loads(raw) if raw.strip() else {}

    kwargs = {
        "site_name": params.get("site_name") or ["linkedin", "indeed"],
        "search_term": params.get("search_term"),
        "location": params.get("location"),
        "results_wanted": min(int(params.get("results_wanted") or 20), 100),
        "distance": params.get("distance"),
        "is_remote": bool(params.get("is_remote", False)),
        "job_type": params.get("job_type") or None,
        "easy_apply": params.get("easy_apply"),
        "hours_old": params.get("hours_old"),
        "country_indeed": params.get("country_indeed") or "usa",
        "linkedin_fetch_description": bool(params.get("linkedin_fetch_description", True)),
        "description_format": "markdown",
        "verbose": 0,
    }
    if params.get("proxies"):
        kwargs["proxies"] = params["proxies"]

    df = scrape_jobs(**{k: v for k, v in kwargs.items() if v is not None})

    results = [row_to_internship(row.to_dict()) for _, row in df.iterrows()] if len(df) else []
    results = [r for r in results if r["url"]]
    json.dump({"results": results}, sys.stdout)


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # noqa: BLE001
        json.dump({"error": str(e)}, sys.stdout)
        sys.exit(1)
