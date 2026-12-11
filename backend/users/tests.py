from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from users.models import Librarian


class TestAuthAPI(APITestCase):
    def setUp(self):
        self.register_data = {
            "first_name": "Alice",
            "last_name": "Smith",
            "email": "alice@example.com",
            "password": "StrongPassword123!",
            "repeat_password": "StrongPassword123!",
        }

    def test_register_login_me_logout(self):
        reg_resp = self.client.post(reverse("api-register"), self.register_data, format="json")
        self.assertEqual(reg_resp.status_code, status.HTTP_201_CREATED)
        self.assertIn("token", reg_resp.data)
        self.assertEqual(Librarian.objects.count(), 1)

        login_resp = self.client.post(
            reverse("api-login"),
            {"email": "alice@example.com", "password": "StrongPassword123!"},
            format="json",
        )
        self.assertEqual(login_resp.status_code, status.HTTP_200_OK)
        token = login_resp.data["token"]

        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token}")
        me_resp = self.client.get(reverse("api-me"))
        self.assertEqual(me_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(me_resp.data["email"], "alice@example.com")

        logout_resp = self.client.post(reverse("api-logout"))
        self.assertEqual(logout_resp.status_code, status.HTTP_200_OK)
