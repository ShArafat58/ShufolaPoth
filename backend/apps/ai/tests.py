"""Router tests with fake providers (no network, no API keys needed)."""
from dataclasses import dataclass
from django.core.cache import cache
from django.test import TestCase
from apps.ai.providers.base import Provider, ProviderError
from apps.ai.router import AIUnavailable, generate
MESSAGES = [{"role": "user", "content": "test"}]
@dataclass
class FakeProvider(Provider):
    answer: str | None = None
    configured: bool = True
    calls: int = 0
    def is_configured(self) -> bool:
        return self.configured
    def complete(self, messages, *, json_mode, temperature, max_tokens) -> str:
        self.calls += 1
        if self.answer is None:
            raise ProviderError(f"{self.name}: rate limited")
        return self.answer
class RouterTests(TestCase):
    def setUp(self):
        cache.clear()
    def test_falls_back_to_next_provider(self):
        first = FakeProvider(name="first", model="m")
        second = FakeProvider(name="second", model="m", answer="ভুট্টা")
        result = generate(MESSAGES, providers=[first, second])
        self.assertEqual(result.text, "ভুট্টা")
        self.assertEqual(result.provider, "second")
        self.assertEqual(first.calls, 1)
    def test_skips_unconfigured_provider(self):
        missing = FakeProvider(name="missing", model="m", configured=False, answer="x")
        ok = FakeProvider(name="ok", model="m", answer="ok")
        self.assertEqual(generate(MESSAGES, providers=[missing, ok]).provider, "ok")
        self.assertEqual(missing.calls, 0)
    def test_second_call_uses_cache(self):
        provider = FakeProvider(name="p", model="m", answer="cached answer")
        generate(MESSAGES, providers=[provider])
        again = generate(MESSAGES, providers=[provider])
        self.assertTrue(again.cached)
        self.assertEqual(provider.calls, 1)
    def test_all_fail_raises(self):
        with self.assertRaises(AIUnavailable):
            generate(MESSAGES, providers=[FakeProvider(name="a", model="m"), FakeProvider(name="b", model="m")])