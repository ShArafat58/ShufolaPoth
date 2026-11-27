"""Providers that speak the OpenAI chat-completions format (Groq, OpenRouter)."""
from dataclasses import dataclass
import requests
from .base import Message, Provider, ProviderError
TIMEOUT_SECONDS = 25
@dataclass
class OpenAICompatibleProvider(Provider):
    base_url: str = ""
    api_key: str = ""
    def is_configured(self) -> bool:
        return bool(self.api_key and self.model)
    def complete(self, messages: list[Message], *, json_mode: bool, temperature: float, max_tokens: int) -> str:
        payload: dict = {
            "model": self.model,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": max_tokens,
        }
        if json_mode:
            payload["response_format"] = {"type": "json_object"}
        if "gpt-oss" in self.model:
            payload["reasoning_effort"] = "low"  # keep thinking short so the answer fits in max_tokens
        try:
            response = requests.post(
                f"{self.base_url}/chat/completions",
                headers={"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"},
                json=payload,
                timeout=TIMEOUT_SECONDS,
            )
        except requests.RequestException as exc:
            raise ProviderError(f"{self.name}: network error: {exc}") from exc
        if response.status_code != 200:
            raise ProviderError(f"{self.name}: HTTP {response.status_code}: {response.text[:200]}")
        try:
            text = response.json()["choices"][0]["message"]["content"]
        except (KeyError, IndexError, ValueError) as exc:
            raise ProviderError(f"{self.name}: unexpected response shape") from exc
        if not text or not text.strip():
            raise ProviderError(f"{self.name}: empty answer")
        return text.strip()