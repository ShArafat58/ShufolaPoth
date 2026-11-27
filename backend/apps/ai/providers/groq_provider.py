"""Groq (main provider). One Provider object per model, because Groq limits each model separately."""
from django.conf import settings
from .openai_compatible import OpenAICompatibleProvider
GROQ_BASE_URL = "https://api.groq.com/openai/v1"
def groq_providers() -> list[OpenAICompatibleProvider]:
    return [
        OpenAICompatibleProvider(
            name=f"groq:{model}", model=model, base_url=GROQ_BASE_URL, api_key=settings.GROQ_API_KEY
        )
        for model in settings.GROQ_MODELS
    ]