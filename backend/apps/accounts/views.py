"""Officer and admin sign-in. JWT access + refresh tokens; the demo buttons sign in without a password."""
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Profile
from .serializers import OfficerRegisterSerializer, ProfileSerializer

DEMO_USERS = {"officer": "demo_officer", "admin": "demo_admin"}


class AuthThrottle(AnonRateThrottle):
    rate = "30/hour"


def session_for(user) -> dict:
    refresh = RefreshToken.for_user(user)
    profile = Profile.objects.select_related("user", "upazila__district").get(user=user)
    return {"access": str(refresh.access_token), "refresh": str(refresh), "user": ProfileSerializer(profile).data}


class OfficerRegister(APIView):
    """POST /api/auth/register/ -> new officer account, signed in."""

    throttle_classes = [AuthThrottle]

    def post(self, request):
        serializer = OfficerRegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        profile = serializer.save()
        return Response(session_for(profile.user), status=status.HTTP_201_CREATED)


class Login(APIView):
    """POST /api/auth/login/ {username, password}"""

    throttle_classes = [AuthThrottle]

    def post(self, request):
        username = str(request.data.get("username", "")).strip()
        password = str(request.data.get("password", ""))
        match = User.objects.filter(username__iexact=username).first()
        user = authenticate(request, username=match.username if match else username, password=password)
        if user is None or not hasattr(user, "profile"):
            return Response({"detail": "bad_credentials"}, status=status.HTTP_401_UNAUTHORIZED)
        return Response(session_for(user))


class DemoLogin(APIView):
    """POST /api/auth/demo-login/ {role: officer|admin} -> signs in the demo account (for judges)."""

    throttle_classes = [AuthThrottle]

    def post(self, request):
        username = DEMO_USERS.get(str(request.data.get("role", "")))
        user = User.objects.filter(username=username, profile__is_demo=True).first() if username else None
        if user is None:
            return Response({"detail": "demo_missing"}, status=status.HTTP_404_NOT_FOUND)
        return Response(session_for(user))


class Me(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile = Profile.objects.select_related("user", "upazila__district").filter(user=request.user).first()
        if profile is None:
            return Response({"detail": "no_profile"}, status=status.HTTP_403_FORBIDDEN)
        return Response(ProfileSerializer(profile).data)
