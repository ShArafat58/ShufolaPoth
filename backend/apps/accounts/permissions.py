"""Role checks. Every logged-in user has a Profile with role admin or officer."""
from rest_framework.permissions import BasePermission


def role_of(user) -> str | None:
    profile = getattr(user, "profile", None)
    return profile.role if profile else None


class IsOfficer(BasePermission):
    """An agriculture officer with a work area (upazila)."""

    message = "Only agriculture officers can use this."

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and role_of(user) == "officer" and user.profile.upazila_id)


class IsAdminRole(BasePermission):
    message = "Only admins can use this."

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and role_of(user) == "admin")
