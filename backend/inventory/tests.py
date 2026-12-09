import os
from io import StringIO
from unittest.mock import patch

from django.core.management import call_command
from rest_framework.test import APITestCase

from .models import Location, OccupancySnapshot, Pallet, Role, Shuttle, UserProfile


class WarehouseTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        credentials = {f"EVAL_{role.upper()}_PASSWORD": "temporary-test-password" for role in Role}
        with patch.dict(os.environ, credentials):
            for _ in range(2):
                call_command("seed_demo", stdout=StringIO())

    def login(self, role):
        response = self.client.post("/api/token/", {
            "username": f"demo_{role}", "password": "temporary-test-password",
        })
        self.assertEqual(response.status_code, 200, response.data)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {response.data['access']}")

    def test_seed_and_role_access(self):
        self.assertEqual(UserProfile.objects.count(), 3)
        self.assertEqual(Location.objects.count(), 25)
        self.assertEqual(Shuttle.objects.count(), 1)
        self.assertEqual(OccupancySnapshot.objects.count(), 7)
        self.assertEqual(self.client.get("/api/floor/").status_code, 401)
        for role in Role:
            with self.subTest(role=role):
                self.login(role)
                self.assertEqual(self.client.get("/api/session/").data["role"], role)
                floor = self.client.get("/api/floor/")
                self.assertEqual(floor.status_code, 200)
                self.assertEqual(len(floor.data["locations"]), 25)
                dashboard = self.client.get("/api/dashboard/")
                self.assertEqual(dashboard.status_code, 403 if role == Role.TECHNICIAN else 200)
        self.login(Role.AUDITOR)
        self.assertEqual(self.client.post("/api/pallets/", {}).status_code, 403)
        self.assertEqual(self.client.delete("/api/pallets/B1/").status_code, 403)

    def test_stock_lifecycle_and_validation(self):
        self.login(Role.TECHNICIAN)
        pallet = {"location": "b1", "number": "P-1", "barcode": "B-1", "quantity": 3}

        def load(**changes):
            return self.client.post("/api/pallets/", {**pallet, **changes}, format="json")

        self.assertEqual(load(location="A1").status_code, 400)
        self.assertEqual(load(location="Z9").status_code, 404)
        self.assertEqual(load(quantity=0).status_code, 400)
        self.assertEqual(load(quantity=1.5).status_code, 400)
        created = load()
        self.assertEqual(created.status_code, 201)
        self.assertEqual(created.data["location"], "B1")
        self.assertEqual(load(number="P-2", barcode="B-2").status_code, 409)
        self.assertEqual(load(location="B2", barcode="B-2").status_code, 409)
        self.assertEqual(load(location="B2", number="P-2").status_code, 409)

        self.login(Role.AUDITOR)
        dashboard = self.client.get("/api/dashboard/").data
        self.assertEqual((dashboard["occupied"], dashboard["free"]), (1, 23))

        self.login(Role.ADMIN)
        self.assertEqual(self.client.delete("/api/pallets/b1/").status_code, 204)
        self.assertEqual(self.client.delete("/api/pallets/B1/").status_code, 409)
        self.assertEqual(Pallet.objects.count(), 0)
