"""AI router: try providers in order until one answers.
Order: Groq model 1 -> Groq model 2 -> Gemini -> OpenRouter.
A cached answer is returned first if the same request was seen before.
If every provider fails, AIUnavailable is raised and the caller shows a friendly message.
"""
import logging
from dataclasses import dataclass
from . import cache
from .providers.base import Message, Provider, ProviderError
from .providers.gemini_provider import gemini_provider
from .providers.groq_provider import groq_providers
from .providers.openrouter_provider import openrouter_provider
logger = logging.getLogger(__name__)
class AIUnavailable(Exception):
    """All providers failed."""
@dataclass
class AIResult:
    text: str
    provider: str
    cached: bool = False
def provider_chain() -> list[Provider]:
    return [*groq_providers(), gemini_provider(), openrouter_provider()]
def generate(
    messages: list[Message],
    *,
    json_mode: bool = False,
    temperature: float = 0.3,
    max_tokens: int = 800,
    cache_ttl: int = 60 * 60 * 24,
    providers: list[Provider] | None = None,
) -> AIResult:
    key = cache.make_key(messages, json_mode)
    hit = cache.get(key)
    if hit:
        return AIResult(text=hit["text"], provider=hit["provider"], cached=True)
    errors: list[str] = []
    for provider in providers if providers is not None else provider_chain():
        if not provider.is_configured():
            errors.append(f"{provider.name}: not configured")
            continue
        try:
            text = provider.complete(messages, json_mode=json_mode, temperature=temperature, max_tokens=max_tokens)
        except ProviderError as exc:
            logger.warning("AI provider failed: %s", exc)
            errors.append(str(exc))
            continue
        cache.put(key, {"text": text, "provider": provider.name}, cache_ttl)
        return AIResult(text=text, provider=provider.name)
    raise AIUnavailable("; ".join(errors))