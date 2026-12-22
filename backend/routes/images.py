import requests
from flask import Blueprint, request, jsonify, current_app
from routes.auth_utils import admin_required

images_bp = Blueprint("images", __name__, url_prefix="/api/images")

UNSPLASH_SEARCH_URL = "https://api.unsplash.com/search/photos"
SERPAPI_URL = "https://serpapi.com/search"

# Official domains to bias the query toward when searching for real product
# photos. We append "site:<domain>" to the search text itself (SerpAPI's
# google_images engine doesn't have a dedicated siteSearch param the way
# Google's own CSE did), so results skew toward the manufacturer's own site.
BRAND_DOMAINS = {
    "nvidia": "nvidia.com",
    "amd": "amd.com",
    "intel": "intel.com",
    "asus": "asus.com",
    "msi": "msi.com",
    "gigabyte": "gigabyte.com",
    "asrock": "asrock.com",
    "corsair": "corsair.com",
    "nzxt": "nzxt.com",
    "noctua": "noctua.at",
    "cooler master": "coolermaster.com",
    "arctic": "arctic.ac",
    "samsung": "samsung.com",
    "kingston": "kingston.com",
    "crucial": "crucial.com",
    "western digital": "westerndigital.com",
    "wd": "westerndigital.com",
    "logitech": "logitech.com",
    "razer": "razer.com",
    "steelseries": "steelseries.com",
    "keychron": "keychron.com",
    "hyperx": "hyperx.com",
    "lg": "lg.com",
    "dell": "dell.com",
    "g.skill": "gskill.com",
}


def guess_domain(query):
    q = query.lower()
    for brand, domain in BRAND_DOMAINS.items():
        if brand in q:
            return domain
    return None


@images_bp.get("/search")
@admin_required
def search_images():
    """
    Admin-only image search, two modes:

    1. Product photos (default) — GET /api/images/search?q=RTX 4090&mode=product
       Uses SerpAPI's Google Images engine, biased toward the manufacturer's
       own domain when the brand is recognized in the query. Returns real
       product photography hotlinked from wherever Google Images found it
       (often the brand's own site, sometimes a retailer).

    2. Lifestyle/stock photos — GET /api/images/search?q=gaming setup&mode=stock
       Falls back to Unsplash for generic, non-product imagery.
    """
    query = request.args.get("q", "").strip()
    if not query:
        return jsonify({"error": "Missing query param 'q'"}), 400

    mode = request.args.get("mode", "product")

    if mode == "product":
        return _search_product_images(query)
    return _search_stock_images(query)


def _search_product_images(query):
    api_key = current_app.config.get("SERPAPI_KEY")
    if not api_key:
        return jsonify({
            "error": "SERPAPI_KEY not configured on the server. "
                     "Get a free key at serpapi.com (no card required) and set it in .env"
        }), 503

    domain = request.args.get("domain") or guess_domain(query)
    search_query = f"{query} site:{domain}" if domain else query

    params = {
        "engine": "google_images",
        "q": search_query,
        "api_key": api_key,
        "safe": "active",
    }

    try:
        resp = requests.get(SERPAPI_URL, params=params, timeout=10)
    except requests.RequestException as e:
        return jsonify({"error": f"Upstream request failed: {e}"}), 502

    if resp.status_code != 200:
        return jsonify({"error": "SerpAPI error", "detail": resp.text}), resp.status_code

    payload = resp.json()

    if "error" in payload:
        return jsonify({"error": payload["error"]}), 502

    images = payload.get("images_results", [])[:8]
    results = [
        {
            "id": img.get("original") or img.get("thumbnail"),
            "thumb": img.get("thumbnail"),
            "regular": img.get("original") or img.get("thumbnail"),
            "credit": img.get("source", domain or "web"),
            "sourcePage": img.get("link"),
        }
        for img in images
    ]

    # If a brand-scoped search comes back empty (e.g. the brand's own site
    # doesn't have an indexed photo for this exact SKU), retry once without
    # the site restriction so the admin still gets something to choose from.
    if not results and domain:
        params["q"] = query
        try:
            resp2 = requests.get(SERPAPI_URL, params=params, timeout=10)
            if resp2.status_code == 200:
                payload2 = resp2.json()
                images2 = payload2.get("images_results", [])[:8]
                results = [
                    {
                        "id": img.get("original") or img.get("thumbnail"),
                        "thumb": img.get("thumbnail"),
                        "regular": img.get("original") or img.get("thumbnail"),
                        "credit": img.get("source", "web"),
                        "sourcePage": img.get("link"),
                    }
                    for img in images2
                ]
        except requests.RequestException:
            pass  # keep the empty result from the first attempt

    return jsonify({"results": results, "domain": domain, "source": "serpapi"})


def _search_stock_images(query):
    access_key = current_app.config.get("UNSPLASH_ACCESS_KEY")
    if not access_key:
        return jsonify({
            "error": "UNSPLASH_ACCESS_KEY not configured on the server. "
                     "Get a free key at unsplash.com/developers and set it in .env"
        }), 503

    try:
        resp = requests.get(
            UNSPLASH_SEARCH_URL,
            params={"query": query, "per_page": 8, "orientation": "squarish"},
            headers={"Authorization": f"Client-ID {access_key}"},
            timeout=8,
        )
    except requests.RequestException as e:
        return jsonify({"error": f"Upstream request failed: {e}"}), 502

    if resp.status_code != 200:
        return jsonify({"error": "Unsplash API error", "detail": resp.text}), resp.status_code

    payload = resp.json()
    results = [
        {
            "id": r["id"],
            "thumb": r["urls"]["thumb"],
            "regular": r["urls"]["regular"],
            "credit": r["user"]["name"],
            "unsplashLink": r["links"]["html"],
        }
        for r in payload.get("results", [])
    ]
    return jsonify({"results": results, "source": "unsplash"})
