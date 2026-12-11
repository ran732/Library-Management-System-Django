from rest_framework import mixins, viewsets

from .models import Transaction
from .serializers import TransactionSerializer


class TransactionViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = TransactionSerializer

    def get_queryset(self):
        queryset = Transaction.objects.select_related("member").order_by("-created_at")
        search = self.request.query_params.get("search")
        if search:
            queryset = queryset.filter(member__name__icontains=search)
        return queryset
