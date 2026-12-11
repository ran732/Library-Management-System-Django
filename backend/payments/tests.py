from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from members.models import Member
from users.models import Librarian

from .models import Transaction


class TestPaymentsAPI(APITestCase):
    def setUp(self):
        self.user = Librarian.objects.create_user(email="test@gmail.com", password="password")
        self.member = Member.objects.create(name="Alice Reader", email="alice@reader.com")
        self.tx = Transaction.objects.create(member=self.member, amount="25.00", payment_method="mpesa")

    def test_list_search_and_delete_payment(self):
        self.client.force_authenticate(user=self.user)
        list_resp = self.client.get(reverse("payment-list"), {"search": "Alice"})
        self.assertEqual(list_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_resp.data), 1)

        del_resp = self.client.delete(reverse("payment-detail", kwargs={"pk": self.tx.pk}))
        self.assertEqual(del_resp.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Transaction.objects.count(), 0)
