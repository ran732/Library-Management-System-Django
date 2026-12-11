from decimal import Decimal

from django.db import transaction
from django.db.models import Q
from django.utils import timezone
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from payments.models import Transaction

from .models import BorrowedBook
from .serializers import BorrowedBookSerializer, LendBooksSerializer, ReturnBookSerializer


class BorrowedBookViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = BorrowedBookSerializer

    def get_queryset(self):
        queryset = BorrowedBook.objects.select_related("member", "book").order_by("-created_at")
        search = self.request.query_params.get("search")
        if search:
            queryset = queryset.filter(
                Q(book__title__icontains=search)
                | Q(book__author__icontains=search)
                | Q(member__name__icontains=search)
            )
        if self.request.query_params.get("overdue") == "true":
            queryset = queryset.filter(return_date__lt=timezone.now().date(), returned=False)
        return queryset

    @transaction.atomic
    def perform_destroy(self, instance):
        if not instance.returned:
            book = instance.book
            book.quantity += 1
            book.save()
        instance.delete()

    @action(detail=False, methods=["post"])
    def lend(self, request):
        serializer = LendBooksSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        member = serializer.validated_data["member"]
        if member.amount_due > 500 or member.calculate_amount_due() > 500:
            return Response(
                {"detail": "Member has exceeded the borrowing limit."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        books = serializer.validated_data["books"]
        return_date = serializer.validated_data["return_date"]
        fine = serializer.validated_data["fine"]
        payment_method = serializer.validated_data["payment_method"]

        created_records = []
        total_fee = Decimal("0.00")

        with transaction.atomic():
            for book in books:
                borrowed = BorrowedBook.objects.create(
                    member=member,
                    book=book,
                    return_date=return_date,
                    fine=fine,
                )
                created_records.append(borrowed)
                book.quantity -= 1
                book.save()
                total_fee += book.borrowing_fee

            Transaction.objects.create(member=member, amount=total_fee, payment_method=payment_method)

        return Response(
            BorrowedBookSerializer(created_records, many=True).data,
            status=status.HTTP_201_CREATED,
        )

    @action(detail=True, methods=["post"], url_path="return")
    def return_book(self, request, pk=None):
        borrowed_book = self.get_object()
        if borrowed_book.returned:
            return Response({"detail": "Book has already been returned."}, status=status.HTTP_400_BAD_REQUEST)

        is_overdue = borrowed_book.return_date < timezone.now().date()
        serializer = ReturnBookSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payment_method = serializer.validated_data.get("payment_method")

        if is_overdue and not payment_method:
            return Response(
                {
                    "detail": "Payment method is required to pay the overdue fine.",
                    "requires_fine_payment": True,
                    "fine": str(borrowed_book.fine),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        with transaction.atomic():
            borrowed_book.returned = True
            borrowed_book.save()

            book = borrowed_book.book
            book.quantity += 1
            book.save()

            if is_overdue:
                Transaction.objects.create(
                    member=borrowed_book.member,
                    amount=borrowed_book.fine,
                    payment_method=payment_method,
                )

        return Response(BorrowedBookSerializer(borrowed_book).data)
