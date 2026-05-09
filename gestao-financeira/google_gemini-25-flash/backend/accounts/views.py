from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from django.utils import timezone
from django.conf import settings
from django.template.loader import render_to_string
from django.core.mail import send_mail
from django.db import transaction
import secrets
from datetime import timedelta

from .models import User
from .serializers import UserInvitationSerializer, UserInvitationAcceptSerializer, UserSerializer, UserUpdateSerializer
from .permissions import IsOwnerOrAccountant, IsOwner

class UserInvitationView(APIView):
    permission_classes = [IsOwner]

    def post(self, request, *args, **kwargs):
        serializer = UserInvitationSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data['email']
        role = serializer.validated_data['role']
        company = request.user.company

        if User.objects.filter(email=email, company=company).exists():
            return Response({'detail': 'User with this email already exists in your company.'}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            invitation_token = secrets.token_urlsafe(32)
            invitation_expires_at = timezone.now() + timedelta(days=7)

            user = User.objects.create_user(
                email=email,
                password=None, # User will set password upon accepting invitation
                role=role,
                company=company,
                invited_by=request.user,
                invitation_token=invitation_token,
                invitation_expires_at=invitation_expires_at,
                is_active=False # User is not active until invitation is accepted
            )

            # Send invitation email
            invitation_link = f"{settings.FRONTEND_URL}/accept-invitation?token={invitation_token}"
            subject = 'Convite para a plataforma de gestão financeira'
            message = render_to_string('emails/invitation_email.html', {
                'user': user,
                'inviter': request.user,
                'company_name': company.name,
                'invitation_link': invitation_link,
            })
            send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [email], fail_silently=False)

        return Response({'detail': 'Invitation sent successfully.'}, status=status.HTTP_200_OK)

class UserInvitationAcceptView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = UserInvitationAcceptSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        token = serializer.validated_data['token']
        password = serializer.validated_data['password']
        first_name = serializer.validated_data['first_name']
        last_name = serializer.validated_data['last_name']

        try:
            user = User.objects.get(invitation_token=token, is_active=False)
        except User.DoesNotExist:
            return Response({'detail': 'Invalid or expired invitation token.'}, status=status.HTTP_400_BAD_REQUEST)

        if user.invitation_expires_at < timezone.now():
            return Response({'detail': 'Invitation token has expired.'}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            user.set_password(password)
            user.first_name = first_name
            user.last_name = last_name
            user.is_active = True
            user.invitation_token = None
            user.invitation_expires_at = None
            user.save()

        return Response({'detail': 'Account activated and password set successfully.'}, status=status.HTTP_200_OK)

class UserListView(generics.ListAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsOwnerOrAccountant]

    def get_queryset(self):
        return User.objects.filter(company=self.request.user.company).exclude(id=self.request.user.id)

class UserDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsOwnerOrAccountant]

    def get_queryset(self):
        return User.objects.filter(company=self.request.user.company)

    def perform_destroy(self, instance):
        if instance.role == User.UserRole.OWNER:
            return Response({'detail': 'Cannot delete the company owner.'}, status=status.HTTP_403_FORBIDDEN)
        instance.delete()

class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

    def get_serializer_class(self):
        if self.request.method == 'PUT' or self.request.method == 'PATCH':
            return UserUpdateSerializer
        return UserSerializer
