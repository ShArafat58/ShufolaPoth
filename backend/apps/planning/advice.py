"""Personal advice for one farmer: the facts for the AI, and a rule-based text if every AI provider is down."""
import json
import re

from apps.ai.prompts import farmer_advice_messages
from apps.ai.router import AIUnavailable, generate

RISK_WORD = {
    "bn": {"low": "কম", "mid": "মাঝারি", "high": "বেশি"},
    "en": {"low": "low", "mid": "medium", "high": "high"},
}
MOVE_SHARE = {"high": 0.5, "mid": 0.3, "low": 0.0}
BN_DIGITS = str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯")
TO_LATIN = str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789")
NUMBER = re.compile(r"\d+(?:\.\d+)?")


def numbers_in(text: str) -> set[str]:
    return {n.rstrip("0").rstrip(".") if "." in n else n for n in NUMBER.findall(text.translate(TO_LATIN))}


def has_only_known_numbers(answer: str, facts: dict) -> bool:
    """Guard against made-up figures: every number in the answer must come from the facts."""
    allowed = numbers_in(json.dumps(facts, ensure_ascii=False)) | {"1", "2", "3", "4"}
    return numbers_in(answer) <= allowed


def _num(value: float, lang: str) -> str:
    text = f"{value:g}"
    return text.translate(BN_DIGITS) if lang == "bn" else text


def build_facts(summary: dict, lang: str) -> dict:
    """Small, model-friendly view of the result page data."""
    bn = lang != "en"
    plan, crowd = summary["plan"], summary["crowd"] or {}
    farmer = summary["farmer"]
    risk = crowd.get("risk", "mid")
    area = plan["area_bigha"]
    move = round(area * MOVE_SHARE.get(risk, 0), 1) if area >= 1 else 0
    name_key = "name_bn" if bn else "name_en"
    reason_key = "reason_bn" if bn else "reason_en"
    return {
        "farmer_name": farmer["name"],
        "place": f'{farmer["upazila"][name_key]}, {farmer["district"][name_key]}',
        "crop": plan["crop_name_bn"] if bn else plan["crop_name_en"],
        "area_bigha": area,
        "season": plan["season"],
        "land_type": plan["land_type"] or "not given",
        "has_irrigation": "not given" if plan["has_irrigation"] is None else plan["has_irrigation"],
        "risk": risk,
        "basis": crowd.get("basis", "national"),
        "local_percent_of_demand": round(crowd["ratio"] * 100) if crowd.get("ratio") else None,
        "farmers_in_upazila_with_this_crop": crowd.get("farmers", 0),
        "national_market": (crowd.get("national") or {}).get(reason_key, ""),
        "suggest_move_bigha": move,
        "alternatives": [
            {
                "crop": alt[name_key],
                "risk": alt["risk"],
                "free_room_bigha": alt["room_bigha"],
                "why": alt["national"][reason_key],
            }
            for alt in summary["alternatives"]
        ],
    }


def rule_based_advice(facts: dict, lang: str) -> str:
    """Plain template used only when no AI provider answers."""
    bn = lang != "en"
    word = RISK_WORD["bn" if bn else "en"][facts["risk"]]
    alt = facts["alternatives"][0] if facts["alternatives"] else None
    n = lambda v: _num(v, lang)  # noqa: E731
    if bn:
        parts = [
            f'{facts["farmer_name"]}, আপনি {n(facts["area_bigha"])} বিঘায় {facts["crop"]} লাগানোর কথা ভাবছেন। এবার এই ফসলে ঝুঁকি {word}।'
            + (f' আপনার উপজেলায় এবার চাহিদার প্রায় {n(facts["local_percent_of_demand"])}% {facts["crop"]} লাগানো হচ্ছে।' if facts["local_percent_of_demand"] else "")
            + f' {facts["national_market"]}',
        ]
        if facts["suggest_move_bigha"] and alt:
            parts.append(f'চাইলে {n(facts["suggest_move_bigha"])} বিঘায় {alt["crop"]} লাগাতে পারেন। এতে ঝুঁকি ভাগ হয়ে যায়। {alt["why"]}')
        else:
            parts.append("আপনার পরিকল্পনা ঠিক আছে বলে মনে হচ্ছে।")
        parts.append("চূড়ান্ত সিদ্ধান্ত আপনার। দরকার হলে আপনার এলাকার কৃষি কর্মকর্তার সাথে কথা বলুন। শুভকামনা রইল।")
    else:
        parts = [
            f'{facts["farmer_name"]}, you plan {n(facts["area_bigha"])} bigha of {facts["crop"]}. The risk this season is {word}.'
            + (f' Your upazila is planting about {facts["local_percent_of_demand"]}% of the local demand.' if facts["local_percent_of_demand"] else "")
            + f' {facts["national_market"]}',
        ]
        if facts["suggest_move_bigha"] and alt:
            parts.append(f'You could put {n(facts["suggest_move_bigha"])} bigha into {alt["crop"]} to spread the risk. {alt["why"]}')
        else:
            parts.append("Your plan looks fine.")
        parts.append("The final decision is yours. Talk to your local agriculture officer if you need help. Good luck.")
    return "\n\n".join(p.strip() for p in parts)


def farmer_advice(summary: dict, lang: str) -> dict:
    lang = "en" if lang == "en" else "bn"
    facts = build_facts(summary, lang)
    try:
        result = generate(farmer_advice_messages(facts, lang), temperature=0.3, max_tokens=1400)
        text = result.text.strip().replace("**", "")
        if len(text) > 40 and has_only_known_numbers(text, facts):
            return {"text": text, "source": "ai", "provider": result.provider, "lang": lang}
    except AIUnavailable:
        pass
    return {"text": rule_based_advice(facts, lang), "source": "rules", "provider": None, "lang": lang}
