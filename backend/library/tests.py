from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from books.models import Book
from members.models import Member
from payments.models import Transaction
from users.models import Librarian


class TestLibraryDashboardAPI(APITestCase):
    def setUp(self):
        self.user = Librarian.objects.create_user(email="test@gmail.com", password="password")
        self.member = Member.objects.create(name="John Doe", email="john@example.com")
        self.book = Book.objects.create(title="Dune", author="Frank Herbert", category="fiction", quantity=3)
        Transaction.objects.create(member=self.member, amount="10.00", payment_method="cash")

    def test_dashboard_and_choices(self):
        self.client.force_authenticate(user=self.user)
        dash = self.client.get(reverse("api-dashboard"))
        self.assertEqual(dash.status_code, status.HTTP_200_OK)
        self.assertEqual(dash.data["total_members"], 1)
        self.assertEqual(dash.data["total_books"], 1)
        self.assertEqual(len(dash.data["recently_added_books"]), 1)

        choices = self.client.get(reverse("api-choices"))
        self.assertEqual(choices.status_code, status.HTTP_200_OK)
        self.assertIn("categories", choices.data)
        self.assertIn("payment_methods", choices.data)
