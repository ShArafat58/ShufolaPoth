import re

from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from apps.geo.models import Upazila

from .models import Profile

USERNAME = re.compile(r"^[A-Za-z0-9_.]{4,30}$")


class ProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username")
    upazila = serializers.SerializerMethodField()

    class Meta:
        model = Profile
        fields = ("username", "full_name", "role", "is_demo", "upazila")

    def get_upazila(self, profile):
        u = profile.upazila
        if u is None:
            return None
        return {
            "id": u.id,
            "name_bn": u.name_bn,
            "name_en": u.name_en,
            "district": {"id": u.district_id, "name_bn": u.district.name_bn, "name_en": u.district.name_en},
            "division_id": u.district.division_id,
        }


class OfficerRegisterSerializer(serializers.Serializer):
    full_name = serializers.CharField(min_length=3, max_length=120)
    username = serializers.CharField(max_length=30)
    password = serializers.CharField(min_length=8, max_length=128, write_only=True)
    upazila_id = serializers.PrimaryKeyRelatedField(queryset=Upazila.objects.all(), source="upazila")

    def validate_username(self, value):
        value = value.strip()
        if not USERNAME.match(value):
            raise serializers.ValidationError("username_format")
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError("username_taken")
        return value

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, data):
        user = User.objects.create_user(username=data["username"], password=data["password"])
        return Profile.objects.create(
            user=user, role=Profile.Role.OFFICER, full_name=data["full_name"].strip(), upazila=data["upazila"]
        )
