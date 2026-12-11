from decimal import Decimal

from django.db.models import Sum
from django.utils import timezone
from rest_framework.response import Response
from rest_framework.views import APIView

from books.models import CATEGORY_CHOICES, Book
from books.serializers import BookSerializer
from borrowing.models import BorrowedBook
from members.models import Member
from payments.models import PAYMENT_METHOD_CHOICES, Transaction


class DashboardAPIView(APIView):
    """Returns dashboard summary metrics and recently added books."""

    def get(self, request):
        today = timezone.now().date()
        unreturned = BorrowedBook.objects.filter(returned=False)
        overdue = unreturned.filter(return_date__lt=today)

        total_amount = Transaction.objects.aggregate(total=Sum("amount"))["total"] or Decimal("0.00")
        overdue_amount = overdue.aggregate(total=Sum("fine"))["total"] or Decimal("0.00")
        recently_added = Book.objects.order_by("-created_at")[:4]

        return Response(
            {
                "total_members": Member.objects.count(),
                "total_books": Book.objects.count(),
                "total_borrowed_books": unreturned.count(),
                "total_overdue_books": overdue.count(),
                "total_amount": total_amount,
                "overdue_amount": overdue_amount,
                "recently_added_books": BookSerializer(recently_added, many=True).data,
            }
        )


class ChoicesAPIView(APIView):
    """Exposes model choices for frontend dropdowns."""

    def get(self, request):
        return Response(
            {
                "categories": [{"value": value, "label": label} for value, label in CATEGORY_CHOICES],
                "payment_methods": [{"value": value, "label": label} for value, label in PAYMENT_METHOD_CHOICES],
            }
        )
