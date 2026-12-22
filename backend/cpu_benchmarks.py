"""
Curated CPU relative-performance index — NOT live-fetched.

Geekbench's official processor-benchmarks.json feed is real and was
verified once directly, but it sits behind Cloudflare's managed bot
challenge for scripted/server-side requests (confirmed: 403 + JS
challenge page from a real Termux/mobile IP). No Python HTTP client
can solve that challenge, so a live fetch isn't viable here — same
dead-end category as the Google CSE deprecation, just discovered later.

Score is a 0-100 relative index blending single-core and multi-core
gaming/productivity performance — comparable within this table only,
not a raw benchmark score. Update manually as new CPUs release.
"""

CPU_INDEX = {
    # AMD — Ryzen 9000 (Zen 5)
    "ryzen 9 9950x3d": 100,
    "ryzen 9 9950x": 94,
    "ryzen 9 9900x": 86,
    "ryzen 7 9800x3d": 90,
    "ryzen 7 9700x": 78,
    "ryzen 5 9600x": 68,
    # AMD — Ryzen 7000 (Zen 4)
    "ryzen 9 7950x3d": 92,
    "ryzen 9 7950x": 88,
    "ryzen 9 7900x": 80,
    "ryzen 7 7800x3d": 82,
    "ryzen 7 7700x": 72,
    "ryzen 7 7700": 70,
    "ryzen 5 7600x": 63,
    "ryzen 5 7600": 60,
    # AMD — Ryzen 5000 (Zen 3, legacy/common "already own")
    "ryzen 9 5950x": 68,
    "ryzen 9 5900x": 63,
    "ryzen 7 5800x3d": 65,
    "ryzen 7 5800x": 58,
    "ryzen 7 5700x": 54,
    "ryzen 5 5600x": 48,
    "ryzen 5 5600": 46,
    "ryzen 5 5500": 38,
    # AMD — Ryzen 3000 (Zen 2, legacy)
    "ryzen 9 3900x": 50,
    "ryzen 7 3800x": 44,
    "ryzen 7 3700x": 42,
    "ryzen 5 3600x": 36,
    "ryzen 5 3600": 34,
    "ryzen 5 3500": 28,
    # Intel — 14th gen
    "core i9-14900k": 96,
    "core i9-14900kf": 96,
    "core i7-14700k": 84,
    "core i7-14700kf": 84,
    "core i5-14600k": 70,
    "core i5-14600kf": 70,
    "core i5-14400f": 55,
    # Intel — 13th gen
    "core i9-13900k": 93,
    "core i7-13700k": 80,
    "core i5-13600k": 66,
    "core i5-13400f": 52,
    "core i5-13400": 52,
    # Intel — 12th gen (legacy, common "already own")
    "core i9-12900k": 84,
    "core i7-12700k": 72,
    "core i5-12600k": 58,
    "core i5-12400f": 44,
    "core i5-12400": 44,
    # Intel — 10th/11th gen (legacy)
    "core i9-11900k": 62,
    "core i7-11700k": 56,
    "core i5-11600k": 46,
    "core i9-10900k": 58,
    "core i7-10700k": 50,
    "core i5-10600k": 42,
    "core i5-10400f": 32,
    "core i5-10400": 32,
}


def normalize_cpu_name(name):
    """'AMD Ryzen 7 7800X3D' -> 'ryzen 7 7800x3d'. Strips brand fluff so
    catalog product names (which often include 'AMD'/'Intel Core') still
    match cleanly against the index keys."""
    n = name.lower()
    n = n.replace("amd", "").replace("intel", "")
    n = n.replace("processor", "").replace("cpu", "")
    return " ".join(n.split()).strip()


def lookup_cpu_score(product_name):
    """Returns (score, matched_key) or (None, None) if no match found."""
    key = normalize_cpu_name(product_name)
    if key in CPU_INDEX:
        return CPU_INDEX[key], key
    for k, score in CPU_INDEX.items():
        if k in key or key in k:
            return score, k
    return None, None
