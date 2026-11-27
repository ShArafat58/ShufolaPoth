"""Small project-level views."""
from django.http import JsonResponse
from django.utils import timezone
def health(request):
    """Used by the frontend and the keep-alive ping to check the API is up."""
    return JsonResponse(
        {
            "status": "ok",
            "service": "shufolapoth-api",
            "time": timezone.localtime().isoformat(),
        }
    )