"""Google Gemini (first fallback after Groq)."""
from dataclasses import dataclass
import requests
from django.conf import settings
from .base import Message, Provider, ProviderError
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
TIMEOUT_SECONDS = 25
@dataclass
class GeminiProvider(Provider):
    api_key: str = ""
    def is_configured(self) -> bool:
        return bool(self.api_key and self.model)
    def complete(self, messages: list[Message], *, json_mode: bool, temperature: float, max_tokens: int) -> str:
        system_text = "\n\n".join(m["content"] for m in messages if m["role"] == "system")
        contents = [
            {"role": "model" if m["role"] == "assistant" else "user", "parts": [{"text": m["content"]}]}
            for m in messages
            if m["role"] != "system"
        ]
        payload: dict = {
            "contents": contents,
            "generationConfig": {"temperature": temperature, "maxOutputTokens": max_tokens},
        }
        if system_text:
            payload["systemInstruction"] = {"parts": [{"text": system_text}]}
        if json_mode:
            payload["generationConfig"]["responseMimeType"] = "application/json"
        try:
            response = requests.post(
                GEMINI_URL.format(model=self.model),
                headers={"x-goog-api-key": self.api_key, "Content-Type": "application/json"},
                json=payload,
                timeout=TIMEOUT_SECONDS,
            )
        except requests.RequestException as exc:
            raise ProviderError(f"{self.name}: network error: {exc}") from exc
        if response.status_code != 200:
            raise ProviderError(f"{self.name}: HTTP {response.status_code}: {response.text[:200]}")
        try:
            parts = response.json()["candidates"][0]["content"]["parts"]
            text = "".join(p.get("text", "") for p in parts)
        except (KeyError, IndexError, ValueError) as exc:
            raise ProviderError(f"{self.name}: unexpected response shape") from exc
        if not text.strip():
            raise ProviderError(f"{self.name}: empty answer")
        return text.strip()
def gemini_provider() -> GeminiProvider:
    return GeminiProvider(
        name=f"gemini:{settings.GEMINI_MODEL}", model=settings.GEMINI_MODEL, api_key=settings.GEMINI_API_KEY
    )