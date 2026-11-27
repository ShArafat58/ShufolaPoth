"""Common interface for all AI providers."""
from dataclasses import dataclass
Message = dict[str, str]  # {"role": "system" | "user" | "assistant", "content": "..."}
class ProviderError(Exception):
    """Any failure: missing key, timeout, rate limit, bad response."""
@dataclass
class Provider:
    name: str
    model: str
    def is_configured(self) -> bool:
        raise NotImplementedError
    def complete(self, messages: list[Message], *, json_mode: bool, temperature: float, max_tokens: int) -> str:
        raise NotImplementedError