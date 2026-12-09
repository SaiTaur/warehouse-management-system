from django.contrib import admin
from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from inventory import views

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/token/", TokenObtainPairView.as_view()),
    path("api/token/refresh/", TokenRefreshView.as_view()),
    path("api/session/", views.session),
    path("api/floor/", views.floor),
    path("api/dashboard/", views.dashboard),
    path("api/pallets/", views.load),
    path("api/pallets/<str:code>/", views.unload),
]
