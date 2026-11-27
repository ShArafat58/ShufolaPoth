"""Speech to text with Groq Whisper (free tier). Bangla is supported."""
import requests
from django.conf import settings

GROQ_TRANSCRIBE_URL = "https://api.groq.com/openai/v1/audio/transcriptions"
WHISPER_MODELS = ("whisper-large-v3", "whisper-large-v3-turbo")
MAX_AUDIO_BYTES = 10 * 1024 * 1024


class VoiceError(Exception):
    """Transcription failed; the officer can still type the text."""


def transcribe(audio_file, language: str = "bn") -> str:
    if not settings.GROQ_API_KEY:
        raise VoiceError("not_configured")
    if audio_file.size > MAX_AUDIO_BYTES:
        raise VoiceError("too_large")
    audio_file.seek(0)
    content = audio_file.read()
    last_error = "failed"
    for model in WHISPER_MODELS:
        try:
            response = requests.post(
                GROQ_TRANSCRIBE_URL,
                headers={"Authorization": f"Bearer {settings.GROQ_API_KEY}"},
                files={"file": (audio_file.name or "voice.webm", content, audio_file.content_type or "audio/webm")},
                data={"model": model, "language": language, "temperature": "0", "response_format": "json"},
                timeout=40,
            )
        except requests.RequestException:
            last_error = "network"
            continue
        if response.status_code == 200:
            text = (response.json().get("text") or "").strip()
            if text:
                return text
            last_error = "empty"
        else:
            last_error = f"http_{response.status_code}"
    raise VoiceError(last_error)
