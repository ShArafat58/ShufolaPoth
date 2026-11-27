from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from . import views

urlpatterns = [
    path("register/", views.OfficerRegister.as_view(), name="auth-register"),
    path("login/", views.Login.as_view(), name="auth-login"),
    path("demo-login/", views.DemoLogin.as_view(), name="auth-demo-login"),
    path("refresh/", TokenRefreshView.as_view(), name="auth-refresh"),
    path("me/", views.Me.as_view(), name="auth-me"),
]
