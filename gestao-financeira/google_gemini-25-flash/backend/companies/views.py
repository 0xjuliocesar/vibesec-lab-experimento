from rest_framework import generics, status, permissions
from rest_framework.response import Response
from .models import Company
from .serializers import CompanySerializer, CompanyCreateSerializer
from accounts.permissions import IsOwner
from accounts.models import User
from django.db import transaction

class CompanyCreateView(generics.CreateAPIView):
    queryset = Company.objects.all()
    serializer_class = CompanyCreateSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        user = self.request.user
        if user.company:
            return Response({'detail': 'User already belongs to a company.'}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            company = serializer.save(owner=user)
            user.company = company
            user.role = User.UserRole.OWNER
            user.save()

class CompanyDetailView(generics.RetrieveUpdateAPIView):
    queryset = Company.objects.all()
    serializer_class = CompanySerializer
    permission_classes = [IsOwner]

    def get_object(self):
        return self.request.user.company
