from datetime import timedelta

from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from books.models import Book
from members.models import Member
from payments.models import Transaction
from users.models import Librarian

from .models import BorrowedBook


class TestBorrowingAPI(APITestCase):
    def setUp(self):
        self.user = Librarian.objects.create_user(email="test@gmail.com", password="password")
        self.member = Member.objects.create(name="John Doe", email="member@gmail.com")
        self.book = Book.objects.create(
            title="Test Title",
            author="Test Author",
            category="fiction",
            quantity=10,
            borrowing_fee="5.00",
        )
        self.future_date = (timezone.now().date() + timedelta(days=7)).isoformat()
        self.lend_data = {
            "member": self.member.pk,
            "books": [self.book.pk],
            "return_date": self.future_date,
            "fine": "2.00",
            "payment_method": "cash",
        }

    def test_authentication_required(self):
        response = self.client.post(reverse("borrowed-book-lend"), self.lend_data, format="json")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(BorrowedBook.objects.count(), 0)

    def test_lend_book_decreases_quantity_and_records_transaction(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.post(reverse("borrowed-book-lend"), self.lend_data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        self.book.refresh_from_db()
        self.assertEqual(BorrowedBook.objects.count(), 1)
        self.assertEqual(Transaction.objects.count(), 1)
        self.assertEqual(self.book.quantity, 9)

    def test_update_and_delete_borrowed_book(self):
        borrowed = BorrowedBook.objects.create(member=self.member, book=self.book, return_date=self.future_date)
        self.book.quantity -= 1
        self.book.save()

        self.client.force_authenticate(user=self.user)
        new_date = (timezone.now().date() + timedelta(days=14)).isoformat()
        patch_resp = self.client.patch(
            reverse("borrowed-book-detail", kwargs={"pk": borrowed.pk}),
            {"return_date": new_date, "fine": "10.00"},
            format="json",
        )
        self.assertEqual(patch_resp.status_code, status.HTTP_200_OK)

        del_resp = self.client.delete(reverse("borrowed-book-detail", kwargs={"pk": borrowed.pk}))
        self.assertEqual(del_resp.status_code, status.HTTP_204_NO_CONTENT)
        self.book.refresh_from_db()
        self.assertEqual(self.book.quantity, 10)

    def test_return_ontime_and_overdue_books(self):
        ontime = BorrowedBook.objects.create(
            member=self.member,
            book=self.book,
            return_date=timezone.now().date() + timedelta(days=5),
        )
        overdue = BorrowedBook.objects.create(
            member=self.member,
            book=self.book,
            return_date=timezone.now().date() - timedelta(days=5),
            fine="15.00",
        )

        self.client.force_authenticate(user=self.user)
        resp_ok = self.client.post(reverse("borrowed-book-return-book", kwargs={"pk": ontime.pk}))
        self.assertEqual(resp_ok.status_code, status.HTTP_200_OK)
        ontime.refresh_from_db()
        self.assertTrue(ontime.returned)

        resp_missing_pm = self.client.post(reverse("borrowed-book-return-book", kwargs={"pk": overdue.pk}))
        self.assertEqual(resp_missing_pm.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertTrue(resp_missing_pm.data["requires_fine_payment"])

        resp_paid = self.client.post(
            reverse("borrowed-book-return-book", kwargs={"pk": overdue.pk}),
            {"payment_method": "cash"},
            format="json",
        )
        self.assertEqual(resp_paid.status_code, status.HTTP_200_OK)
        overdue.refresh_from_db()
        self.assertTrue(overdue.returned)
        self.assertEqual(Transaction.objects.count(), 1)
