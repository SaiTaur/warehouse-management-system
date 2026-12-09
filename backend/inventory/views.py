from django.db import IntegrityError, OperationalError, connection, transaction
from django.http import Http404
from rest_framework import serializers, status
from rest_framework.decorators import api_view
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response

from .models import Location, OccupancySnapshot, Pallet, Role, Shuttle, UserProfile


class PalletInput(serializers.Serializer):
    location = serializers.CharField(max_length=2)
    number = serializers.CharField(max_length=64)
    barcode = serializers.CharField(max_length=64)
    quantity = serializers.IntegerField(min_value=1, max_value=2147483647)


def role_for(user):
    if user.is_superuser:
        return Role.ADMIN
    role = UserProfile.objects.filter(user=user).values_list("role", flat=True).first()
    if role not in Role.values:
        raise PermissionDenied("This account has no warehouse role.")
    return role


def stock_location(code):
    location = Location.objects.select_for_update().filter(code=code.upper()).first()
    if location is None:
        raise Http404("Unknown location.")
    if location.transfer:
        raise serializers.ValidationError({"location": "A1 is the transfer point."})
    return location


def conflict(message):
    return Response({"detail": message}, status=status.HTTP_409_CONFLICT)


def retry_if_sqlite_locked(error):
    if connection.vendor != "sqlite" or "database is locked" not in str(error).lower():
        raise error
    return Response(
        {"detail": "Storage is busy. Please retry."},
        status=status.HTTP_503_SERVICE_UNAVAILABLE,
        headers={"Retry-After": "1"},
    )


@api_view(["GET"])
def session(request):
    return Response({
        "username": request.user.username,
        "role": role_for(request.user),
        "can_manage_users": request.user.is_superuser,
    })


@api_view(["GET"])
def floor(request):
    role_for(request.user)
    locations = [
        {"code": location.code, "transfer": location.transfer, "pallet": (
            {"number": location.pallet.number, "barcode": location.pallet.barcode,
             "quantity": location.pallet.quantity} if hasattr(location, "pallet") else None
        )}
        for location in Location.objects.select_related("pallet").order_by("code")
    ]
    shuttle = Shuttle.objects.order_by("identifier").values("identifier", "status", "battery").first()
    return Response({"locations": locations, "shuttle": shuttle})


@api_view(["GET"])
def dashboard(request):
    if role_for(request.user) not in (Role.ADMIN, Role.AUDITOR):
        raise PermissionDenied()
    slots = Location.objects.filter(transfer=False)
    occupied = slots.filter(pallet__isnull=False).count()
    capacity = slots.count()
    history = list(OccupancySnapshot.objects.order_by("-date").values("date", "occupied")[:7])
    for row in history:
        row["free"] = 24 - row["occupied"]
    return Response({
        "occupied": occupied, "free": capacity - occupied, "history": list(reversed(history))
    })


@api_view(["POST"])
def load(request):
    if role_for(request.user) not in (Role.ADMIN, Role.TECHNICIAN):
        raise PermissionDenied()
    serializer = PalletInput(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    try:
        with transaction.atomic():
            location = stock_location(data["location"])
            data["location"] = location.code
            if Pallet.objects.filter(location=location).exists():
                return conflict("This location is occupied.")
            if Pallet.objects.filter(number=data["number"]).exists():
                return conflict("This pallet number is already in use.")
            if Pallet.objects.filter(barcode=data["barcode"]).exists():
                return conflict("This barcode is already in use.")
            Pallet.objects.create(
                location=location, number=data["number"], barcode=data["barcode"],
                quantity=data["quantity"],
            )
    except IntegrityError:
        return conflict("The location, pallet number, or barcode is already in use.")
    except OperationalError as error:
        return retry_if_sqlite_locked(error)
    return Response(data, status=status.HTTP_201_CREATED)


@api_view(["DELETE"])
def unload(request, code):
    if role_for(request.user) not in (Role.ADMIN, Role.TECHNICIAN):
        raise PermissionDenied()
    try:
        with transaction.atomic():
            location = stock_location(code)
            deleted, _ = Pallet.objects.filter(location=location).delete()
            if not deleted:
                return conflict("This location is empty.")
    except OperationalError as error:
        return retry_if_sqlite_locked(error)
    return Response(status=status.HTTP_204_NO_CONTENT)
