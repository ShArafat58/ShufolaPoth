"""Check every AI provider and the fallback chain.
Usage: python manage.py ai_check
"""
from django.core.management.base import BaseCommand
from apps.ai.providers.base import ProviderError
from apps.ai.router import AIUnavailable, generate, provider_chain
TEST_MESSAGES = [
    {"role": "system", "content": "তুমি একজন কৃষি সহকারী। সবসময় সহজ বাংলায় এক বাক্যে উত্তর দাও।"},
    {"role": "user", "content": "রবি মৌসুমে আলুর বদলে কোন একটা ফসল লাগানো যায়?"},
]
class Command(BaseCommand):
    help = "Test each AI provider and the router fallback chain."
    def handle(self, *args, **options):
        for provider in provider_chain():
            if not provider.is_configured():
                self.stdout.write(self.style.WARNING(f"SKIP  {provider.name} (no API key)"))
                continue
            try:
                text = provider.complete(TEST_MESSAGES, json_mode=False, temperature=0.3, max_tokens=300)
                self.stdout.write(self.style.SUCCESS(f"OK    {provider.name}: {text[:120]}"))
            except ProviderError as exc:
                self.stdout.write(self.style.ERROR(f"FAIL  {exc}"))
        try:
            result = generate(TEST_MESSAGES, cache_ttl=60)
            self.stdout.write(self.style.SUCCESS(f"\nROUTER -> {result.provider}: {result.text[:120]}"))
        except AIUnavailable as exc:
            self.stdout.write(self.style.ERROR(f"\nROUTER: all providers failed: {exc}"))