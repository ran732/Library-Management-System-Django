from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from users.models import Librarian

from .models import Book


class TestBookAPI(APITestCase):
    def setUp(self):
        self.user = Librarian.objects.create_user(email="test@gmail.com", password="password")
        self.data = {
            "title": "Test Title",
            "author": "Test Author",
            "category": "fiction",
            "quantity": 10,
            "borrowing_fee": "1.00",
        }
        self.book = Book.objects.create(
            title="Existing Book",
            author="Existing Author",
            category="fiction",
            quantity=5,
            borrowing_fee="2.00",
        )

    def test_authentication_required(self):
        response = self.client.get(reverse("book-list"))
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_create_book(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.post(reverse("book-list"), self.data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Book.objects.count(), 2)
        self.assertEqual(response.data["status"], "available")

    def test_invalid_book_fails(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.post(reverse("book-list"), {"title": "", "author": "Author"}, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Book.objects.count(), 1)

    def test_list_and_search_books(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.get(reverse("book-list"), {"search": "Existing"})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_update_book(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.patch(
            reverse("book-detail", kwargs={"pk": self.book.pk}),
            {"title": "Updated Title", "quantity": 0},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.book.refresh_from_db()
        self.assertEqual(self.book.title, "Updated Title")
        self.assertEqual(self.book.status, "not-available")

    def test_delete_book(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.delete(reverse("book-detail", kwargs={"pk": self.book.pk}))
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Book.objects.count(), 0)
