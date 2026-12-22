from flask import Blueprint, request, jsonify
from models import Product
from gpu_benchmarks import lookup_gpu_score
from cpu_benchmarks import lookup_cpu_score
from fps_benchmarks import list_games, lookup_fps

benchmark_bp = Blueprint("benchmark", __name__, url_prefix="/api/benchmark")

# Verdict thresholds — deliberately conservative. A small delta isn't
# worth calling an "upgrade" even if technically faster.
UPGRADE_THRESHOLD_PCT = 15
SIDEGRADE_THRESHOLD_PCT = 5


def _verdict(delta_pct):
    if delta_pct >= UPGRADE_THRESHOLD_PCT:
        return "upgrade"
    if delta_pct <= -UPGRADE_THRESHOLD_PCT:
        return "downgrade"
    if abs(delta_pct) <= SIDEGRADE_THRESHOLD_PCT:
        return "sidegrade"
    return "upgrade" if delta_pct > 0 else "downgrade"


def _compare_gpu(owned_name, candidate_name):
    owned_score, owned_key = lookup_gpu_score(owned_name)
    cand_score, cand_key = lookup_gpu_score(candidate_name)

    if owned_score is None or cand_score is None:
        return {
            "available": False,
            "reason": "no_data",
            "message": "We don't have benchmark data for one of these GPUs yet.",
        }

    delta_pct = round(((cand_score - owned_score) / owned_score) * 100, 1)
    return {
        "available": True,
        "category": "gpu",
        "metric": "Relative performance index",
        "owned": {"name": owned_name, "matched": owned_key, "score": owned_score},
        "candidate": {"name": candidate_name, "matched": cand_key, "score": cand_score},
        "delta_pct": delta_pct,
        "verdict": _verdict(delta_pct),
        "source": "curated_index",
    }


def _compare_cpu(owned_name, candidate_name):
    owned_score, owned_key = lookup_cpu_score(owned_name)
    cand_score, cand_key = lookup_cpu_score(candidate_name)

    if owned_score is None or cand_score is None:
        return {
            "available": False,
            "reason": "no_data",
            "message": "We don't have benchmark data for one of these CPUs yet.",
        }

    delta_pct = round(((cand_score - owned_score) / owned_score) * 100, 1)
    return {
        "available": True,
        "category": "cpu",
        "metric": "Relative performance index",
        "owned": {"name": owned_name, "matched": owned_key, "score": owned_score},
        "candidate": {"name": candidate_name, "matched": cand_key, "score": cand_score},
        "delta_pct": delta_pct,
        "verdict": _verdict(delta_pct),
        "source": "curated_index",
    }


@benchmark_bp.get("/compare")
def compare():
    """
    GET /api/benchmark/compare?owned=<product_id or free-text name>&candidate=<product_id>&category=gpu|cpu

    'owned' can be either a product ID in our catalog OR a free-text name
    (for hardware the user has but we don't sell, e.g. an old GTX 1660).
    'candidate' must be a product ID in our catalog (the one being viewed).
    """
    owned_param = request.args.get("owned", "").strip()
    candidate_id = request.args.get("candidate", "").strip()
    category = request.args.get("category", "").strip().lower()

    if not owned_param or not candidate_id:
        return jsonify({"error": "Missing 'owned' or 'candidate' param"}), 400

    candidate = Product.query.get(candidate_id)
    if not candidate:
        return jsonify({"error": "Candidate product not found"}), 404

    # 'owned' may itself be a product ID (from a saved "My Rig") or free text
    owned_product = Product.query.get(owned_param)
    owned_name = owned_product.name if owned_product else owned_param

    cat = category or candidate.category
    if cat not in ("gpu", "cpu"):
        return jsonify({
            "available": False,
            "reason": "unsupported_category",
            "message": f"Benchmark comparison isn't available for '{cat}' yet — only GPUs and CPUs.",
        })

    if cat == "gpu":
        result = _compare_gpu(owned_name, candidate_name=candidate.name)
    else:
        result = _compare_cpu(owned_name, candidate_name=candidate.name)

    result["candidate_product_id"] = candidate.id
    return jsonify(result)


@benchmark_bp.get("/fps/games")
def fps_games():
    """GET /api/benchmark/fps/games — list of games with real FPS data, for the game picker UI."""
    return jsonify({"games": list_games()})


@benchmark_bp.get("/fps/compare")
def fps_compare():
    """
    GET /api/benchmark/fps/compare?owned=<name or product id>&candidate=<product id>&game=<slug>&resolution=1080p|1440p|4k

    Real sourced FPS numbers (not a percentage estimate) for both the
    user's current GPU and the candidate product, in a specific game at
    a specific resolution. This is the literal "benchmarked against the
    one you already own" feature at FPS granularity.
    """
    owned_param = request.args.get("owned", "").strip()
    candidate_id = request.args.get("candidate", "").strip()
    game_slug = request.args.get("game", "").strip()
    resolution = request.args.get("resolution", "1080p").strip().lower()

    if not owned_param or not candidate_id or not game_slug:
        return jsonify({"error": "Missing 'owned', 'candidate', or 'game' param"}), 400

    if resolution not in ("1080p", "1440p", "4k"):
        return jsonify({"error": "resolution must be one of: 1080p, 1440p, 4k"}), 400

    candidate = Product.query.get(candidate_id)
    if not candidate:
        return jsonify({"error": "Candidate product not found"}), 404

    if candidate.category != "gpu":
        return jsonify({
            "available": False,
            "reason": "unsupported_category",
            "message": "FPS comparison is only available for graphics cards.",
        })

    owned_product = Product.query.get(owned_param)
    owned_name = owned_product.name if owned_product else owned_param

    owned_result = lookup_fps(game_slug, owned_name, resolution)
    candidate_result = lookup_fps(game_slug, candidate.name, resolution)

    if not owned_result or not candidate_result:
        missing = []
        if not owned_result:
            missing.append("your GPU")
        if not candidate_result:
            missing.append("this product")
        return jsonify({
            "available": False,
            "reason": "no_data",
            "message": f"No benchmark data found for {' and '.join(missing)} in this game at {resolution}.",
        })

    owned_fps = owned_result["fps"]
    cand_fps = candidate_result["fps"]
    delta_pct = round(((cand_fps - owned_fps) / owned_fps) * 100, 1)

    return jsonify({
        "available": True,
        "game": game_slug,
        "resolution": resolution,
        "owned": {
            "name": owned_name,
            "matched": owned_result["matched_gpu"],
            "fps": owned_fps,
            "low1pctFps": owned_result.get("low1pct"),
        },
        "candidate": {
            "name": candidate.name,
            "matched": candidate_result["matched_gpu"],
            "fps": cand_fps,
            "low1pctFps": candidate_result.get("low1pct"),
        },
        "delta_pct": delta_pct,
        "verdict": _verdict(delta_pct),
        "candidate_product_id": candidate.id,
    })
