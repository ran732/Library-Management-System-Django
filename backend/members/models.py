from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone

from users.models import AbstractBaseModel


class Member(AbstractBaseModel):
    name = models.CharField(max_length=100)
    email = models.EmailField()
    amount_due = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0.00,
        validators=[MinValueValidator(0.00), MaxValueValidator(500.00)],
    )

    def __str__(self):
        return f"{self.name}"

    def calculate_amount_due(self):
        borrowed_books = self.borrowed_books.all()
        amount = 0
        for book in borrowed_books:
            if book.return_date < timezone.now().date() and not book.returned:
                amount += book.fine
        return amount
