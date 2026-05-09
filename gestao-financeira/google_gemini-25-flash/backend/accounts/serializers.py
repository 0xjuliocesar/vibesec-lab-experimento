from djoser.serializers import UserCreateSerializer as DjoserUserCreateSerializer, UserSerializer as DjoserUserSerializer
from rest_framework import serializers
from .models import User

class UserCreateSerializer(DjoserUserCreateSerializer):
    class Meta(DjoserUserCreateSerializer.Meta):
        model = User
        fields = ('id', 'email', 'first_name', 'last_name', 'password', 'role', 'company')
        read_only_fields = ('role', 'company') # Role and company are set by invitation or owner

class UserSerializer(DjoserUserSerializer):
    company_name = serializers.CharField(source='company.name', read_only=True)

    class Meta(DjoserUserSerializer.Meta):
        model = User
        fields = ('id', 'email', 'first_name', 'last_name', 'role', 'company', 'company_name', 'is_active', 'date_joined')
        read_only_fields = ('email', 'role', 'company', 'company_name', 'is_active', 'date_joined')

class UserInvitationSerializer(serializers.Serializer):
    email = serializers.EmailField()
    role = serializers.ChoiceField(choices=User.UserRole.choices)

    def validate_role(self, value):
        request = self.context.get('request')
        if request and request.user.role != User.UserRole.OWNER:
            raise serializers.ValidationError('Only owners can invite users.')
        if value == User.UserRole.OWNER:
            raise serializers.ValidationError('Cannot invite another owner.')
        return value

class UserInvitationAcceptSerializer(serializers.Serializer):
    token = serializers.CharField(max_length=64)
    password = serializers.CharField(write_only=True)
    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150)

class UserUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('first_name', 'last_name')
