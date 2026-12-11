from decimal import Decimal

from django.utils import timezone
from rest_framework import serializers

from books.models import Book
from members.models import Member
from payments.models import PAYMENT_METHOD_CHOICES

from .models import BorrowedBook


class BorrowedBookSerializer(serializers.ModelSerializer):
    member_name = serializers.CharField(source="member.name", read_only=True)
    book_title = serializers.CharField(source="book.title", read_only=True)
    book_author = serializers.CharField(source="book.author", read_only=True)
    is_overdue = serializers.SerializerMethodField()

    class Meta:
        model = BorrowedBook
        fields = [
            "id",
            "member",
            "member_name",
            "book",
            "book_title",
            "book_author",
            "return_date",
            "returned",
            "fine",
            "is_overdue",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "member", "book", "returned", "created_at", "updated_at"]

    def get_is_overdue(self, obj):
        return not obj.returned and obj.return_date < timezone.now().date()


class LendBooksSerializer(serializers.Serializer):
    member = serializers.PrimaryKeyRelatedField(queryset=Member.objects.all())
    books = serializers.ListField(
        child=serializers.PrimaryKeyRelatedField(queryset=Book.objects.all()),
        allow_empty=False,
    )
    return_date = serializers.DateField()
    fine = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=Decimal("0.00"))
    payment_method = serializers.ChoiceField(choices=PAYMENT_METHOD_CHOICES)

    def validate_books(self, books):
        for book in books:
            if book.quantity < 1:
                raise serializers.ValidationError(f"'{book.title}' is currently out of stock.")
        return books


class ReturnBookSerializer(serializers.Serializer):
    payment_method = serializers.ChoiceField(choices=PAYMENT_METHOD_CHOICES, required=False)
