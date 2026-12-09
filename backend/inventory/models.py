from django.conf import settings
from django.db import models
from django.db.models import Q


class Role(models.TextChoices):
    ADMIN = "admin", "Admin"
    AUDITOR = "auditor", "Auditor"
    TECHNICIAN = "technician", "Technician"


class UserProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    role = models.CharField(max_length=10, choices=Role.choices)


class Location(models.Model):
    code = models.CharField(max_length=2, unique=True)
    transfer = models.BooleanField(default=False)


class Pallet(models.Model):
    number = models.CharField(max_length=64, unique=True)
    barcode = models.CharField(max_length=64, unique=True)
    quantity = models.PositiveIntegerField()
    location = models.OneToOneField(Location, on_delete=models.PROTECT, related_name="pallet")

    class Meta:
        constraints = [
            models.CheckConstraint(condition=Q(quantity__gt=0), name="positive_pallet_quantity"),
        ]


class Shuttle(models.Model):
    identifier = models.CharField(max_length=32, unique=True)
    status = models.CharField(max_length=32)
    battery = models.PositiveSmallIntegerField()


class OccupancySnapshot(models.Model):
    date = models.DateField(unique=True)
    occupied = models.PositiveSmallIntegerField()
