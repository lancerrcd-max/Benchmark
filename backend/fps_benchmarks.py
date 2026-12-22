"""
Real, sourced FPS benchmark data for 6 demanding games across
1080p/1440p/4K — the actual delivery of "every part, benchmarked
against the one you already own" at the FPS level, not just a
relative percentage.

CRITICAL: every number here is sourced from actual reviewer benchmark
charts (TechPowerUp, TechSpot/Hardware Unboxed, Hardware Times,
PCOptimizedSettings) — not fabricated or generated from a formula.
Coverage is intentionally incomplete: null means no reliable published
benchmark was found for that GPU/game/resolution combo, and we surface
that honestly rather than guessing. Do not fill nulls with interpolated
or estimated values — leave them null, or add a real sourced number.

Each resolution entry is {"avg": <fps or None>, "low1pct": <fps or None>}.
"avg" is the reviewer's average FPS; "low1pct" is their reported 1% low
(the average of the slowest 1% of frames — the number that actually
tracks stutter/frame-time consistency, which "avg" alone hides).
low1pct is null across most of this file right now: reviewers publish
it as a bar in an image chart, not as machine-readable text, so it has
to be read off the chart by a person and typed in — do not estimate it
from "avg" (e.g. avg * 0.7) or backfill it from a different game/scene's
ratio. Add real low1pct numbers here as you source them from the same
chart/scene the avg came from; leave null otherwise.

Settings notes per game (matters for interpreting the numbers):
- Cyberpunk 2077: Ultra preset, ray tracing OFF, no upscaling
- Alan Wake 2: High preset, ray tracing OFF, no upscaling
- Black Ops 6: Extreme preset, no upscaling
- Hogwarts Legacy: Ultra preset, ray tracing OFF, no upscaling
- Horizon Forbidden West: Very High preset, no upscaling
- Red Dead Redemption 2: Favorite/highest preset, no upscaling
"""

GAMES = {
    "cyberpunk2077": {
        "name": 'Cyberpunk 2077',
        "source": 'TechSpot/Hardware Unboxed Phantom Liberty benchmark (Sep 2023); TechSpot RTX 70-series retrospective (Nov 2025); GamersNexus RTX 5060 Ti review (2025); Engadget RTX 5060 Ti review (2025); PCOptimizedSettings',
        "preset": 'Ultra, no ray tracing, no upscaling',
        "gpus": {
            "rtx 4090": {"1080p": {"avg": 160, "low1pct": None}, "1440p": {"avg": 192, "low1pct": None}, "4k": {"avg": 108, "low1pct": None}},
            "rx 7900 xtx": {"1080p": {"avg": 184, "low1pct": None}, "1440p": {"avg": 157, "low1pct": None}, "4k": {"avg": 88, "low1pct": None}},
            "rtx 4080": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 145, "low1pct": None}, "4k": {"avg": 78, "low1pct": None}},
            "rtx 3090": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 118, "low1pct": None}, "4k": {"avg": 65, "low1pct": None}},
            "rx 6900 xt": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 114, "low1pct": None}, "4k": {"avg": 62, "low1pct": None}},
            "rx 7800 xt": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 113, "low1pct": None}, "4k": {"avg": 60, "low1pct": None}},
            "rtx 3080": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 104, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rx 6800 xt": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 112, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rtx 4070": {"1080p": {"avg": 100, "low1pct": None}, "1440p": {"avg": 104, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rx 7700 xt": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 95, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rx 6800": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 98, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rtx 3070 ti": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 84, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rtx 3070": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 82, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rtx 5060 ti": {"1080p": {"avg": 122, "low1pct": None}, "1440p": {"avg": 68, "low1pct": None}, "4k": {"avg": 31, "low1pct": None}},
            "rtx 4060 ti": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 78, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rx 6750 xt": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 80, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rx 7600": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 60, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rtx 4060": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 60, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "gtx 1080 ti": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 56, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
        },
    },
    "alanwake2": {
        "name": 'Alan Wake 2',
        "source": 'Hardware Times benchmark (Nov 2023/Feb 2024); PCOptimizedSettings',
        "preset": 'High, no ray tracing, no upscaling',
        "gpus": {
            "rtx 4090": {"1080p": {"avg": 153.6, "low1pct": None}, "1440p": {"avg": 108, "low1pct": None}, "4k": {"avg": 59, "low1pct": None}},
            "rx 7900 xtx": {"1080p": {"avg": 140, "low1pct": None}, "1440p": {"avg": 95, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rtx 4080 super": {"1080p": {"avg": 125.4, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rtx 4080": {"1080p": {"avg": 118, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rx 7900 xt": {"1080p": {"avg": 125, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rx 7800 xt": {"1080p": {"avg": 100, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rtx 3090": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 68, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rx 6900 xt": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 60, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rtx 3080": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 60, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rx 6700 xt": {"1080p": {"avg": 60, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rtx 3070": {"1080p": {"avg": 60, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
        },
    },
    "blackops6": {
        "name": 'Call of Duty: Black Ops 6',
        "source": 'TechPowerUp benchmark review, Oct 2024',
        "preset": 'Extreme, no upscaling',
        "gpus": {
            "rtx 4090": {"1080p": {"avg": 140, "low1pct": None}, "1440p": {"avg": 130, "low1pct": None}, "4k": {"avg": 102, "low1pct": None}},
            "rx 7900 xtx": {"1080p": {"avg": 140, "low1pct": None}, "1440p": {"avg": 120, "low1pct": None}, "4k": {"avg": 89, "low1pct": None}},
            "rtx 4080 super": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": 74, "low1pct": None}},
            "rx 7900 xt": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": 78, "low1pct": None}},
            "rtx 3080": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 60, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rx 6900 xt": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 68, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rtx 4070 ti": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": 60, "low1pct": None}},
            "rx 7600": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 60, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rtx 3070": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 60, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rtx 3060": {"1080p": {"avg": 60, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rx 6600": {"1080p": {"avg": 60, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rx 5700 xt": {"1080p": {"avg": 60, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "arc a770": {"1080p": {"avg": 59, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rtx 2080 ti": {"1080p": {"avg": 65, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
        },
    },
    "hogwartslegacy": {
        "name": 'Hogwarts Legacy',
        "source": 'TechPowerUp benchmark review, Feb 2023',
        "preset": 'Ultra, no ray tracing, no upscaling',
        "gpus": {
            "rtx 4090": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": 68, "low1pct": None}},
            "rx 7900 xtx": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": 62, "low1pct": None}},
            "rtx 3080": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 62, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rx 6800 xt": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 63, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rtx 2080 ti": {"1080p": {"avg": 62, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rtx 3070": {"1080p": {"avg": 61, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rx 6700 xt": {"1080p": {"avg": 61, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "gtx 1080 ti": {"1080p": {"avg": 56, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rx 5700 xt": {"1080p": {"avg": 55, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
        },
    },
    "horizonforbiddenwest": {
        "name": 'Horizon Forbidden West',
        "source": 'TechPowerUp benchmark review + PCOptimizedSettings, Mar-May 2024',
        "preset": 'Very High, no upscaling',
        "gpus": {
            "rtx 4090": {"1080p": {"avg": 155, "low1pct": None}, "1440p": {"avg": 130, "low1pct": None}, "4k": {"avg": 100, "low1pct": None}},
            "rtx 4080 super": {"1080p": {"avg": 150, "low1pct": None}, "1440p": {"avg": 116, "low1pct": None}, "4k": {"avg": 88, "low1pct": None}},
            "rx 7900 xtx": {"1080p": {"avg": 145, "low1pct": None}, "1440p": {"avg": 118, "low1pct": None}, "4k": {"avg": 87, "low1pct": None}},
            "rx 7900 xt": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": 84, "low1pct": None}},
            "rx 7900 gre": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": 78, "low1pct": None}},
            "rtx 4070": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": 65, "low1pct": None}},
            "rtx 3080": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 55, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rtx 4060 ti": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 60, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rtx 4060": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 59, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rx 6600 xt": {"1080p": {"avg": 60, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rx 5700 xt": {"1080p": {"avg": 60, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
        },
    },
    "rdr2": {
        "name": 'Red Dead Redemption 2',
        "source": 'TechPowerUp benchmark review + TechSpot, Nov 2019',
        "preset": 'Highest preset, no upscaling',
        "gpus": {
            "rtx 2080 ti": {"1080p": {"avg": 100, "low1pct": None}, "1440p": {"avg": 50, "low1pct": None}, "4k": {"avg": 45.5, "low1pct": None}},
            "radeon vii": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 54, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rtx 2080 super": {"1080p": {"avg": None, "low1pct": None}, "1440p": {"avg": 60, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rtx 2070": {"1080p": {"avg": 60, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rx 5700 xt": {"1080p": {"avg": 60, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rtx 2060": {"1080p": {"avg": 55, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "gtx 1080": {"1080p": {"avg": 52, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "gtx 1660 ti": {"1080p": {"avg": 50, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "rx 580": {"1080p": {"avg": 45, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
            "gtx 1060": {"1080p": {"avg": 38, "low1pct": None}, "1440p": {"avg": None, "low1pct": None}, "4k": {"avg": None, "low1pct": None}},
        },
    },
}


def normalize_gpu_name(name):
    """Same normalization approach as gpu_benchmarks.py — strips brand/
    AIB fluff down to a matchable key."""
    n = name.lower()
    n = n.replace("nvidia", "").replace("geforce", "").replace("amd", "").replace("radeon", "")
    n = n.replace("intel", "")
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


def list_games():
    """Returns [{slug, name, preset, source}] for the game picker UI."""
    return [
        {"slug": slug, "name": g["name"], "preset": g["preset"], "source": g["source"]}
        for slug, g in GAMES.items()
    ]


def lookup_fps(game_slug, gpu_name, resolution):
    """
    Returns {"fps": float, "low1pct": float | None, "matched_gpu": str}
    or None if no average FPS data exists for this combo.
    resolution must be one of "1080p", "1440p", "4k".

    "fps" (the average) is required for a result to be returned at all —
    that's the figure the compare UI is built around. "low1pct" is
    included whenever it's been sourced and is None otherwise; callers
    should treat a None low1pct as "not available", not as "0" or "same
    as average".
    """
    game = GAMES.get(game_slug)
    if not game:
        return None
    key = normalize_gpu_name(gpu_name)
    gpus = game["gpus"]

    matched_key = None
    if key in gpus:
        matched_key = key
    else:
        for k in gpus:
            if k in key or key in k:
                matched_key = k
                break

    if not matched_key:
        return None

    entry = gpus[matched_key].get(resolution)
    if not entry or entry.get("avg") is None:
        return None

    return {"fps": entry["avg"], "low1pct": entry.get("low1pct"), "matched_gpu": matched_key}
