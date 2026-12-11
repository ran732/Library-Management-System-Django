from django.core.validators import MinValueValidator
from django.db import models

from users.models import AbstractBaseModel

STATUS_CHOICES = (
    ("available", "Available"),
    ("not-available", "Not-Available"),
)

CATEGORY_CHOICES = (
    ("fiction", "Fiction"),
    ("non-fiction", "Non-Fiction"),
    ("biography", "Biography"),
    ("history", "History"),
    ("science", "Science"),
    ("poetry", "Poetry"),
    ("drama", "Drama"),
    ("religion", "Religion"),
    ("children", "Children"),
    ("other", "Other"),
)


class Book(AbstractBaseModel):
    title = models.CharField(max_length=100)
    author = models.CharField(max_length=100)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    quantity = models.PositiveIntegerField(default=0)
    borrowing_fee = models.DecimalField(
        max_digits=10, decimal_places=2, default=1.00, validators=[MinValueValidator(1.00)]
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="available")

    def __str__(self):
        return f"{self.title} by {self.author}"

    def save(self, *args, **kwargs):
        self.status = "available" if self.quantity > 0 else "not-available"
        super().save(*args, **kwargs)
