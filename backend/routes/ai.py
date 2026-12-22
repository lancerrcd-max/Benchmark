"""
AI features: build recommender, product Q&A chat, and admin description
drafts. All three go through call_claude() (routes/ai_client.py) and
share one rule: the model is a suggestion engine only. It never gets to
invent a product, price, or spec that isn't already in the DB, and it
never writes to the database directly:

  - /recommend-build and /chat are only ever allowed to describe
    products from a catalog snapshot built server-side from real Product
    rows. Any product id the model returns is re-checked against the DB
    before it reaches the client — an id the model hallucinated (or a
    now-out-of-stock/deleted product) is silently dropped, not trusted.
  - /generate-description returns a draft string. Nothing is saved until
    the admin explicitly hits Save in ProductForm — same as if they'd
    typed it themselves.

None of these endpoints are rate-limited yet — /chat and /recommend-build
are intentionally public (no login wall on a "help me pick parts" or "ask
a question" feature), which also means anyone can spend your Anthropic
API quota by hammering them. Fine for a personal project; add real rate
limiting (Flask-Limiter or similar) before this sees real traffic.
"""
import json

from flask import Blueprint, request, jsonify, current_app

from models import Product
from routes.auth_utils import admin_required
from routes.ai_client import call_claude, AIError

ai_bp = Blueprint("ai", __name__, url_prefix="/api/ai")

# Haiku for chat (cheap, high-volume, answers are short and grounded
# anyway); Sonnet for the two tasks that need more judgment.
CHAT_MODEL = "claude-haiku-4-5-20251001"
RECOMMEND_MODEL = "claude-sonnet-5"
DESCRIPTION_MODEL = "claude-sonnet-5"

MAX_CHAT_MESSAGE_LEN = 800
MAX_CHAT_HISTORY = 8  # messages, not turns


def _ai_key():
    return current_app.config.get("ANTHROPIC_API_KEY") or None


def _catalog_snapshot(limit_per_category=8):
    """Compact, LLM-readable text of real in-stock products, grouped by
    category. This is the ONLY source of truth the AI features are
    allowed to describe products from — never the model's own training
    data, which has no idea what's actually in this store or in stock."""
    products = Product.query.filter_by(stock=True).all()
    by_cat = {}
    for p in products:
        by_cat.setdefault(p.category, []).append(p)
    lines = []
    for cat, items in by_cat.items():
        lines.append(f"## {cat}")
        for p in items[:limit_per_category]:
            lines.append(f"- id={p.id} | {p.name} | ${p.price} | {p.specs}")
    return "\n".join(lines)


@ai_bp.post("/recommend-build")
def recommend_build():
    api_key = _ai_key()
    if not api_key:
        return jsonify({"error": "AI features aren't configured on the server yet."}), 503

    data = request.get_json(silent=True) or {}
    use_case = (data.get("useCase") or "").strip()
    if not use_case:
        return jsonify({"error": "Tell me what you're building for (e.g. \"1440p gaming\", \"video editing\")."}), 400

    budget = data.get("budget")
    if budget is not None and budget != "":
        try:
            budget = int(budget)
        except (TypeError, ValueError):
            return jsonify({"error": "Budget must be a number"}), 400
    else:
        budget = None

    catalog = _catalog_snapshot()
    if not catalog:
        return jsonify({"error": "No in-stock products to build from right now."}), 503

    system = (
        "You are a PC build recommender for an e-commerce store called BENCHMARK. "
        "You may ONLY recommend products from the CATALOG list below, referenced by "
        "their exact id — never invent a product, spec, or price, and never mention "
        "anything not in the list. Pick at most one product per category that best "
        "fits the user's use case and budget. If nothing in the catalog reasonably "
        "fits, say so in your reasoning instead of picking something anyway.\n\n"
        f"CATALOG (id | name | price | specs):\n{catalog}\n\n"
        "Respond with ONLY a JSON object, no other text, no markdown fences, in "
        'exactly this shape: {"productIds": ["id1", "id2"], "reasoning": "2-3 '
        'sentences explaining the picks"}'
    )
    user_msg = f"Use case: {use_case}" + (f"\nBudget: ${budget}" if budget else "")

    try:
        reply = call_claude(api_key, RECOMMEND_MODEL, system, [{"role": "user", "content": user_msg}], max_tokens=700)
    except AIError as e:
        return jsonify({"error": str(e)}), 502

    try:
        parsed = json.loads(reply)
        ids = parsed.get("productIds", [])
        reasoning = parsed.get("reasoning", "")
    except (json.JSONDecodeError, AttributeError):
        return jsonify({"error": "AI response wasn't in the expected format — try again."}), 502

    # Never trust the model's own claim that a product exists — re-verify
    # every id against the DB and silently drop anything that doesn't
    # check out (hallucinated id, deleted product, went out of stock
    # between building the snapshot and now).
    picks = []
    for pid in ids if isinstance(ids, list) else []:
        p = Product.query.get(pid)
        if p and p.stock:
            picks.append(p.to_dict())

    total = sum(p["price"] for p in picks)
    if budget and total > budget:
        reasoning = f"{reasoning} (Note: this comes to ${total}, over your ${budget} budget — swap a part to bring it down.)"

    return jsonify({"picks": picks, "total": total, "reasoning": reasoning})


@ai_bp.post("/chat")
def chat():
    api_key = _ai_key()
    if not api_key:
        return jsonify({"error": "AI features aren't configured on the server yet."}), 503

    data = request.get_json(silent=True) or {}
    message = (data.get("message") or "").strip()
    if not message:
        return jsonify({"error": "Message is required"}), 400
    if len(message) > MAX_CHAT_MESSAGE_LEN:
        return jsonify({"error": f"Message too long (max {MAX_CHAT_MESSAGE_LEN} characters)"}), 400

    history = data.get("history", [])
    if not isinstance(history, list):
        history = []
    clean_history = []
    for h in history[-MAX_CHAT_HISTORY:]:
        if not isinstance(h, dict):
            continue
        role = h.get("role")
        content = str(h.get("content", ""))[:MAX_CHAT_MESSAGE_LEN]
        if role in ("user", "assistant") and content:
            clean_history.append({"role": role, "content": content})

    product_id = data.get("productId")
    if product_id:
        p = Product.query.get(product_id)
        context = (
            f"The user is currently looking at this product:\n"
            f"id={p.id} | {p.name} | ${p.price} | {p.specs}\n{p.description}"
            if p else "The user was looking at a product, but it's no longer available."
        )
    else:
        context = _catalog_snapshot(limit_per_category=5)

    system = (
        "You are a helpful shopping assistant for BENCHMARK, a PC hardware store. "
        "Answer using ONLY the product info given below — never invent specs, prices, "
        "or stock status, and never discuss anything unrelated to this store's products "
        "(politics, other retailers, general chit-chat). If you don't have the info, "
        "say so plainly and suggest checking the product page. Keep answers to 2-4 "
        "sentences.\n\n" + context
    )

    messages = clean_history + [{"role": "user", "content": message}]

    try:
        reply = call_claude(api_key, CHAT_MODEL, system, messages, max_tokens=400)
    except AIError as e:
        return jsonify({"error": str(e)}), 502

    return jsonify({"reply": reply})


@ai_bp.post("/generate-description")
@admin_required
def generate_description():
    """Admin-only draft generator. Takes name/category/specs straight from
    the product form (works for brand-new, not-yet-saved products too —
    no DB id required) and returns a draft string. The admin still has to
    hit Save for it to go anywhere."""
    api_key = _ai_key()
    if not api_key:
        return jsonify({"error": "AI features aren't configured on the server yet."}), 503

    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    category = (data.get("category") or "").strip()
    specs = (data.get("specs") or "").strip()
    if not name:
        return jsonify({"error": "Product name is required"}), 400

    # A few of the store's own existing descriptions as style examples, so
    # drafts match the tone that's already there instead of generic ad-copy.
    examples = (
        Product.query.filter(Product.description.isnot(None), Product.description != "")
        .limit(3).all()
    )
    example_text = "\n".join(f"- {e.name}: {e.description}" for e in examples) or "(no examples yet)"

    system = (
        "You write product descriptions for BENCHMARK, a PC hardware e-commerce store. "
        "Match the tone of the existing examples below: factual, specific, one or two "
        "sentences, no hype words like 'amazing' or 'incredible', and don't invent specs "
        "beyond what's given.\n\n"
        f"Existing examples:\n{example_text}\n\n"
        "Respond with ONLY the description text, nothing else — no quotes, no preamble."
    )
    user_msg = f"Product: {name}\nCategory: {category}\nSpecs: {specs}"

    try:
        reply = call_claude(api_key, DESCRIPTION_MODEL, system, [{"role": "user", "content": user_msg}], max_tokens=200)
    except AIError as e:
        return jsonify({"error": str(e)}), 502

    return jsonify({"description": reply.strip()})
