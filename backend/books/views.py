from django.db.models import Q
from rest_framework import viewsets

from .models import Book
from .serializers import BookSerializer


class BookViewSet(viewsets.ModelViewSet):
    serializer_class = BookSerializer

    def get_queryset(self):
        queryset = Book.objects.order_by("-created_at")
        search = self.request.query_params.get("search")
        if search:
            queryset = queryset.filter(Q(title__icontains=search) | Q(author__icontains=search))
        if self.request.query_params.get("available_only") == "true":
            queryset = queryset.filter(quantity__gt=0)
        return queryset
