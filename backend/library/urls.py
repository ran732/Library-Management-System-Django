from django.urls import path

from .views import ChoicesAPIView, DashboardAPIView

urlpatterns = [
    path("dashboard/", DashboardAPIView.as_view(), name="api-dashboard"),
    path("choices/", ChoicesAPIView.as_view(), name="api-choices"),
]
