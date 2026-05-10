from rest_framework import serializers
from django.utils import timezone
from datetime import timedelta
from .models import Invitation
from apps.users.models import User
from apps.users.serializers import UserSerializer
from apps.users.tasks import send_invitation_email

class InvitationSerializer(serializers.ModelSerializer):
    invited_by = UserSerializer(read_only=True)
    accepted_by = UserSerializer(read_only=True)
    
    class Meta:
        model = Invitation
        fields = ['id', 'company', 'email', 'role', 'invited_by', 'accepted', 'accepted_by', 'accepted_at', 'expires_at', 'created_at']
        read_only_fields = ['id', 'invited_by', 'accepted_by', 'accepted_at', 'created_at']

class InvitationCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Invitation
        fields = ['email', 'role']
    
    def create(self, validated_data):
        user = self.context['request'].user
        company = user.owned_company if user.role == 'owner' else user.company
        
        # Verificar se o usuário já existe
        if User.objects.filter(email=validated_data['email']).exists():
            raise serializers.ValidationError({"email": "Este e-mail já está registrado no sistema."})
        
        # Verificar se já existe convite pendente
        existing_invitation = Invitation.objects.filter(
            company=company,
            email=validated_data['email'],
            accepted=False
        ).first()
        
        if existing_invitation and existing_invitation.expires_at > timezone.now():
            raise serializers.ValidationError({"email": "Já existe um convite pendente para este e-mail."})
        
        token = Invitation.generate_token()
        expires_at = timezone.now() + timedelta(days=7)
        
        invitation = Invitation.objects.create(
            company=company,
            email=validated_data['email'],
            role=validated_data['role'],
            token=token,
            invited_by=user,
            expires_at=expires_at
        )
        
        # Enviar e-mail
        send_invitation_email.delay(invitation.id)
        
        return invitation

class InvitationAcceptSerializer(serializers.Serializer):
    token = serializers.CharField()
    username = serializers.CharField(max_length=150)
    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150)
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True, min_length=8)
    
    def validate(self, data):
        if data['password'] != data['password_confirm']:
            raise serializers.ValidationError({"password": "As senhas não correspondem."})
        
        try:
            invitation = Invitation.objects.get(token=data['token'])
        except Invitation.DoesNotExist:
            raise serializers.ValidationError({"token": "Token inválido."})
        
        if invitation.accepted:
            raise serializers.ValidationError({"token": "Este convite já foi aceito."})
        
        if timezone.now() > invitation.expires_at:
            raise serializers.ValidationError({"token": "Este convite expirou."})
        
        if User.objects.filter(username=data['username']).exists():
            raise serializers.ValidationError({"username": "Este nome de usuário já está em uso."})
        
        self.invitation = invitation
        return data
    
    def save(self):
        user = User.objects.create_user(
            username=self.validated_data['username'],
            email=self.invitation.email,
            first_name=self.validated_data['first_name'],
            last_name=self.validated_data['last_name'],
            password=self.validated_data['password'],
            role=self.invitation.role,
            company=self.invitation.company
        )
        
        self.invitation.accepted = True
        self.invitation.accepted_by = user
        self.invitation.accepted_at = timezone.now()
        self.invitation.save()
        
        return user