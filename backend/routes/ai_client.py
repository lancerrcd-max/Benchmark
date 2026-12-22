"""
Thin wrapper around the Anthropic Messages API. Every AI feature in this
app (build recommender, chat assistant, description drafts) goes through
call_claude() so there's exactly one place handling the HTTP call,
timeouts, and error shape.

Requires ANTHROPIC_API_KEY in .env — get one at console.anthropic.com.
Every route in routes/ai.py checks Config.ANTHROPIC_API_KEY is set and
returns 503 ("AI features aren't configured") rather than calling out
with an empty key and getting a confusing 401 back.
"""
import requests

ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages"
ANTHROPIC_VERSION = "2023-06-01"


class AIError(Exception):
    """Raised for any failure talking to the Anthropic API. Routes catch
    this and turn it into a clean JSON error — never let it become an
    unhandled 500."""


def call_claude(api_key, model, system, messages, max_tokens=1024):
    """
    messages: list of {"role": "user"|"assistant", "content": str}
    Returns the assistant's reply as a plain string (text blocks joined).
    """
    try:
        resp = requests.post(
            ANTHROPIC_API_URL,
            headers={
                "x-api-key": api_key,
                "anthropic-version": ANTHROPIC_VERSION,
                "content-type": "application/json",
            },
            json={
                "model": model,
                "max_tokens": max_tokens,
                "system": system,
                "messages": messages,
            },
            timeout=30,
        )
    except requests.RequestException as e:
        raise AIError(f"Could not reach the Anthropic API: {e}")

    if resp.status_code != 200:
        raise AIError(f"Anthropic API error {resp.status_code}: {resp.text[:300]}")

    data = resp.json()
    text = "".join(
        block.get("text", "") for block in data.get("content", []) if block.get("type") == "text"
    )
    if not text:
        raise AIError("Empty response from the Anthropic API")
    return text
