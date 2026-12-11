from rest_framework import serializers

from .models import Transaction


class TransactionSerializer(serializers.ModelSerializer):
    member_name = serializers.CharField(source="member.name", read_only=True)

    class Meta:
        model = Transaction
        fields = ["id", "member", "member_name", "amount", "payment_method", "created_at"]
        read_only_fields = fields
