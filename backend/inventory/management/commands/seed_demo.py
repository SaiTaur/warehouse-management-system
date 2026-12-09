import os
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils.timezone import localdate

from inventory.models import Location, OccupancySnapshot, Role, Shuttle, UserProfile


class Command(BaseCommand):
    help = "Create the warehouse grid, shuttle, snapshots and disposable demo accounts."

    @transaction.atomic
    def handle(self, *args, **options):
        user_model = get_user_model()
        for role in Role:
            prefix = f"EVAL_{role.upper()}"
            username = os.environ.get(f"{prefix}_USERNAME", f"demo_{role}")
            password = os.environ.get(f"{prefix}_PASSWORD")
            if not password:
                raise CommandError(f"Set {prefix}_PASSWORD to a disposable password.")
            user, created = user_model.objects.get_or_create(
                username=username, defaults={"is_staff": role == Role.ADMIN,
                                             "is_superuser": role == Role.ADMIN}
            )
            if created:
                user.set_password(password)
                user.save(update_fields=["password"])
                UserProfile.objects.create(user=user, role=role)
            elif not UserProfile.objects.filter(user=user, role=role).exists():
                raise CommandError(f"{username} already exists and is not this demo account.")

        for row in "ABCDE":
            for column in range(1, 6):
                code = f"{row}{column}"
                Location.objects.get_or_create(code=code, defaults={"transfer": code == "A1"})
        Shuttle.objects.get_or_create(
            identifier="SH-01", defaults={"status": "Idle", "battery": 86}
        )
        today = localdate()
        for days_ago, occupied in zip(range(6, -1, -1), [9, 11, 10, 13, 12, 14, 12]):
            OccupancySnapshot.objects.get_or_create(
                date=today - timedelta(days=days_ago), defaults={"occupied": occupied}
            )
        self.stdout.write(self.style.SUCCESS("Warehouse demo data is ready."))
