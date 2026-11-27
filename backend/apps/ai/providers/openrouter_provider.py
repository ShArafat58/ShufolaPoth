"""OpenRouter free models (last online fallback)."""
from django.conf import settings
from .openai_compatible import OpenAICompatibleProvider
OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"
def openrouter_provider() -> OpenAICompatibleProvider:
    return OpenAICompatibleProvider(
        name=f"openrouter:{settings.OPENROUTER_MODEL}",
        model=settings.OPENROUTER_MODEL,
        base_url=OPENROUTER_BASE_URL,
        api_key=settings.OPENROUTER_API_KEY,
    )