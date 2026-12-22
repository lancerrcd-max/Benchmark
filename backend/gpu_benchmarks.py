"""
Curated GPU performance index — NOT live-scraped.

Why static: PassMark/UserBenchmark/manufacturer numbers disagree by
10-30 percentage points on the same matchup depending on source and
methodology, and none offer a stable free API. A hand-curated index,
sourced once from multiple public benchmark aggregates and cross-checked,
is more defensible than picking one contradictory live source.

Score is a 0-100 relative index (NOT raw FPS) — roughly a blended
synthetic + 1440p gaming composite. Comparable within this table only;
don't treat it as an absolute FPS/TFLOPs figure.

Update this file periodically as new cards release — that's a deliberate
manual step, not automated, to keep the numbers defensible.
"""

GPU_INDEX = {
    # NVIDIA — 50-series
    "rtx 5090": 100,
    "rtx 5080": 82,
    "rtx 5070 ti": 68,
    "rtx 5070": 58,
    "rtx 5060 ti": 46,
    "rtx 5060 ti 16gb": 46,
    "rtx 5060": 36,
    # NVIDIA — 40-series
    "rtx 4090": 96,
    "rtx 4080 super": 74,
    "rtx 4080": 71,
    "rtx 4070 ti super": 65,
    "rtx 4070 ti": 60,
    "rtx 4070 super": 55,
    "rtx 4070": 49,
    "rtx 4060 ti": 38,
    "rtx 4060": 32,
    # NVIDIA — 30-series (legacy, common "already own" cards)
    "rtx 3090 ti": 68,
    "rtx 3090": 64,
    "rtx 3080 ti": 60,
    "rtx 3080": 56,
    "rtx 3070 ti": 47,
    "rtx 3070": 44,
    "rtx 3060 ti": 38,
    "rtx 3060": 30,
    "rtx 3050": 20,
    # AMD — 7000-series
    "rx 7900 xtx": 78,
    "rx 7900 xt": 70,
    "rx 7900 gre": 62,
    "rx 7800 xt": 54,
    "rx 7700 xt": 46,
    "rx 7600 xt": 34,
    "rx 7600": 30,
    # AMD — 6000-series (legacy)
    "rx 6950 xt": 56,
    "rx 6900 xt": 52,
    "rx 6800 xt": 49,
    "rx 6800": 44,
    "rx 6700 xt": 38,
    "rx 6650 xt": 30,
    "rx 6600": 25,
    # Intel Arc
    "arc b580": 33,
    "arc b570": 27,
    "arc a770": 31,
    "arc a750": 28,
    "arc a580": 24,
}


def normalize_gpu_name(name):
    """Strip brand/marketing fluff down to a matchable key, e.g.
    'MAXSUN GeForce RTX 5060 Ti iCraft OC AIGA' -> 'rtx 5060 ti'
    'NVIDIA GeForce RTX 4090' -> 'rtx 4090'
    """
    n = name.lower()
    n = n.replace("nvidia", "").replace("geforce", "").replace("amd", "").replace("radeon", "")
    n = n.replace("intel", "")
    # Strip common AIB/marketing suffixes so custom-brand cards still match
    noise = [
        "gaming x", "gaming oc", "gaming trio", "trio", "strix", "tuf", "eagle",
        "aorus", "ventus", "suprim", "phantom", "icraft", "aiga", "vision",
        "windforce", "dual", "oc edition", "amp", "ftw3", "founders edition",
        "reference", "hellhound", "pulse", "nitro+", "nitro", "red devil",
        "taichi", "steel legend", " oc", " x3d",
    ]
    for term in noise:
        n = n.replace(term, "")
    return " ".join(n.split()).strip()


def lookup_gpu_score(product_name):
    """Returns (score, matched_key) or (None, None) if no match found."""
    key = normalize_gpu_name(product_name)
    if key in GPU_INDEX:
        return GPU_INDEX[key], key
    # Fallback: substring match (handles cases like "16gb" suffix variants)
    for k, score in GPU_INDEX.items():
        if k in key or key in k:
            return score, k
    return None, None
