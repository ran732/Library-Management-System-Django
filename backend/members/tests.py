from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from users.models import Librarian

from .models import Member


class TestMemberAPI(APITestCase):
    def setUp(self):
        self.user = Librarian.objects.create_user(email="test@gmail.com", password="password")
        self.member = Member.objects.create(name="John Doe", email="johndoe@gmail.com")
        self.data = {"name": "Jane Doe", "email": "janedoe@gmail.com"}

    def test_authentication_required(self):
        response = self.client.post(reverse("member-list"), self.data, format="json")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(Member.objects.count(), 1)

    def test_create_member(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.post(reverse("member-list"), self.data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Member.objects.count(), 2)

    def test_duplicate_email_rejected(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.post(
            reverse("member-list"),
            {"name": "Duplicate", "email": "johndoe@gmail.com"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_update_member(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.patch(
            reverse("member-detail", kwargs={"pk": self.member.pk}),
            {"name": "John Updated"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.member.refresh_from_db()
        self.assertEqual(self.member.name, "John Updated")

    def test_delete_member(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.delete(reverse("member-detail", kwargs={"pk": self.member.pk}))
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Member.objects.count(), 0)
