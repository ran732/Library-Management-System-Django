from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("users.urls")),
    path("api/members/", include("members.urls")),
    path("api/books/", include("books.urls")),
    path("api/borrowed-books/", include("borrowing.urls")),
    path("api/payments/", include("payments.urls")),
    path("api/", include("library.urls")),
]
