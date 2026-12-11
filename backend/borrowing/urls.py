from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import BorrowedBookViewSet

router = DefaultRouter()
router.register(r"", BorrowedBookViewSet, basename="borrowed-book")

urlpatterns = [
    path("", include(router.urls)),
]
