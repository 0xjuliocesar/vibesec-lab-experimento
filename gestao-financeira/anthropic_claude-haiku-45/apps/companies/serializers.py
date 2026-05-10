from rest_framework import serializers
from .models import Company, BankAccount, BankStatement
from apps.users.serializers import UserSerializer

class CompanySerializer(serializers.ModelSerializer):
    owner = UserSerializer(read_only=True)
    
    class Meta:
        model = Company
        fields = ['id', 'name', 'cnpj', 'owner', 'description', 'logo', 'phone', 'email', 'address', 'city', 'state', 'zip_code', 'is_active', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']

class CompanyCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Company
        fields = ['name', 'cnpj', 'description', 'phone', 'email', 'address', 'city', 'state', 'zip_code']
    
    def create(self, validated_data):
        validated_data['owner'] = self.context['request'].user
        return super().create(validated_data)

class BankAccountSerializer(serializers.ModelSerializer):
    class Meta:
        model = BankAccount
        fields = ['id', 'company', 'bank_name', 'account_number', 'agency_number', 'account_type', 'initial_balance', 'current_balance', 'is_active', 'created_at', 'updated_at']
        read_only_fields = ['id', 'current_balance', 'created_at', 'updated_at']

class BankStatementSerializer(serializers.ModelSerializer):
    reconciled_by = UserSerializer(read_only=True)
    
    class Meta:
        model = BankStatement
        fields = ['id', 'bank_account', 'statement_date', 'opening_balance', 'closing_balance', 'is_reconciled', 'reconciled_by', 'reconciled_at', 'created_at', 'updated_at']
        read_only_fields = ['id', 'reconciled_by', 'reconciled_at', 'created_at', 'updated_at']