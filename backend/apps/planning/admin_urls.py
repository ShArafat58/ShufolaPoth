from django.urls import path

from . import admin_views

urlpatterns = [
    path("overview/", admin_views.AdminOverview.as_view(), name="manage-overview"),
    path("officers/", admin_views.AdminOfficers.as_view(), name="manage-officers"),
    path("demand/", admin_views.AdminDemand.as_view(), name="manage-demand"),
]
