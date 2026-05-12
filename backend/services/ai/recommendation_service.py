"""
AI outfit recommendation engine.
Uses Claude / GPT-4o to generate outfit suggestions based on user's wardrobe and preferences.
Falls back to rule-based matching when LLM unavailable.
"""

import logging
import json
from typing import Optional

logger = logging.getLogger(__name__)

SEASONAL_PALETTES = {
    "Spring": ["#F5E6D3", "#DDE5B6", "#A7C957", "#6A994E"],
    "Summer": ["#CAF0F8", "#90E0EF", "#0096C7", "#F4D35E"],
    "Fall": ["#8B3A3A", "#C19A6B", "#5C4033", "#A0522D"],
    "Winter": ["#1C2541", "#3A506B", "#5BC0EB", "#F5F5F0"],
}

STYLE_COMBINATIONS = {
    "Casual": [
        {"pieces": ["T-shirt", "Jeans", "Sneakers"], "tags": ["Easy", "Daily"]},
        {"pieces": ["Hoodie", "Joggers", "Trainers"], "tags": ["Relaxed", "Cosy"]},
    ],
    "Formal": [
        {"pieces": ["Oxford Shirt", "Tailored Trousers", "Derby Shoes"], "tags": ["Sharp", "Professional"]},
        {"pieces": ["Blazer", "Turtleneck", "Chinos", "Loafers"], "tags": ["Smart", "Polished"]},
    ],
    "Street": [
        {"pieces": ["Graphic Tee", "Cargo Pants", "Chunky Sneakers"], "tags": ["Bold", "Urban"]},
        {"pieces": ["Hoodie", "Wide-leg Jeans", "High-tops", "Cap"], "tags": ["Hype", "Youth"]},
    ],
    "Luxury": [
        {"pieces": ["Cashmere Sweater", "Tailored Pants", "Leather Shoes"], "tags": ["Elevated", "Timeless"]},
        {"pieces": ["Silk Shirt", "Slim Trousers", "Patent Loafers"], "tags": ["Refined", "Editorial"]},
    ],
}


async def generate_recommendations(
    user_preferences: list[str],
    wardrobe_items: list[dict],
    style_filter: Optional[str] = None,
    season_filter: Optional[str] = None,
    limit: int = 10,
) -> list[dict]:
    """
    Generate personalised outfit recommendations.
    Tries Claude API first, falls back to rule-based.
    """
    try:
        return await _llm_recommendations(
            user_preferences, wardrobe_items, style_filter, season_filter, limit
        )
    except Exception as e:
        logger.warning(f"LLM recommendations failed: {e}. Using rule-based fallback.")
        return _rule_based_recommendations(user_preferences, wardrobe_items, style_filter, season_filter, limit)


async def _llm_recommendations(
    user_preferences: list[str],
    wardrobe_items: list[dict],
    style_filter: Optional[str],
    season_filter: Optional[str],
    limit: int,
) -> list[dict]:
    import anthropic

    client = anthropic.AsyncAnthropic()

    wardrobe_summary = json.dumps(wardrobe_items[:50], indent=2)
    prefs = ", ".join(user_preferences) if user_preferences else "versatile everyday style"

    prompt = f"""You are a personal AI fashion stylist. Generate {limit} outfit recommendations.

User style preferences: {prefs}
Style filter: {style_filter or 'None'}
Season: {season_filter or 'All Year'}

User's wardrobe (sample):
{wardrobe_summary}

Return a JSON array of outfit objects. Each object must have:
- title: string (creative outfit name)
- pieces: array of 3-5 clothing item names
- match_score: number 0-100 (how well it suits the user)
- reason: string (personalised explanation, max 100 chars)
- style: string (one of: Casual, Formal, Street, Luxury, Minimal, Vintage)
- season: string (Spring/Summer/Fall/Winter/All Year)
- tags: array of 2-3 mood/vibe strings
- colors: array of 3-4 hex colour codes

Return ONLY valid JSON, no markdown."""

    message = await client.messages.create(
        model="claude-opus-4-7",
        max_tokens=2048,
        messages=[{"role": "user", "content": prompt}],
    )
    text = message.content[0].text
    # Strip any accidental markdown
    if "```" in text:
        text = text.split("```")[1].lstrip("json").strip()
    return json.loads(text)


def _rule_based_recommendations(
    user_preferences: list[str],
    wardrobe_items: list[dict],
    style_filter: Optional[str],
    season_filter: Optional[str],
    limit: int,
) -> list[dict]:
    results = []
    styles = [style_filter] if style_filter else list(STYLE_COMBINATIONS.keys())

    for style in styles:
        combos = STYLE_COMBINATIONS.get(style, [])
        for combo in combos:
            if len(results) >= limit:
                break
            season = season_filter or "All Year"
            palette = SEASONAL_PALETTES.get(season, ["#D4AF37", "#F5F5F0", "#1A1A1A", "#8B7355"])

            score = 85
            if style in user_preferences:
                score = min(99, score + 10)

            results.append({
                "id": f"rec_{style}_{len(results)}",
                "title": f"{style} Ensemble {len(results) + 1}",
                "pieces": combo["pieces"],
                "match_score": score,
                "reason": f"Based on your {style.lower()} style preferences",
                "style": style,
                "season": season,
                "tags": combo["tags"],
                "colors": palette[:4],
            })

    return results[:limit]
