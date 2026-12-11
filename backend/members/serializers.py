from rest_framework import serializers

from .models import Member


class MemberSerializer(serializers.ModelSerializer):
    computed_amount_due = serializers.SerializerMethodField()

    class Meta:
        model = Member
        fields = ["id", "name", "email", "amount_due", "computed_amount_due", "created_at", "updated_at"]
        read_only_fields = ["id", "amount_due", "computed_amount_due", "created_at", "updated_at"]

    def get_computed_amount_due(self, obj):
        return obj.calculate_amount_due()

    def validate_email(self, value):
        qs = Member.objects.filter(email__iexact=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("A member with that email already exists.")
        return value
