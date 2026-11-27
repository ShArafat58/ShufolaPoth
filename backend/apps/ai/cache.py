"""Answer cache so the same question does not spend API quota twice."""
import hashlib
import json
from django.core.cache import cache
PREFIX = "ai:v1:"
def make_key(messages: list[dict], json_mode: bool) -> str:
    raw = json.dumps({"m": messages, "j": json_mode}, ensure_ascii=False, sort_keys=True)
    return PREFIX + hashlib.sha256(raw.encode("utf-8")).hexdigest()
def get(key: str) -> dict | None:
    return cache.get(key)
def put(key: str, value: dict, ttl_seconds: int) -> None:
    cache.set(key, value, ttl_seconds)