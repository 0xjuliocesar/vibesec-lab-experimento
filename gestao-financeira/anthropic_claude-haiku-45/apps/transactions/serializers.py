from rest_framework import serializers
from .models import Transaction, TransactionCategory, TransactionAttachment, TransactionHistory
from apps.users.serializers import UserSerializer

class TransactionCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = TransactionCategory
        fields = ['id', 'name', 'category_type', 'description', 'is_active', 'created_at']
        read_only_fields = ['id', 'created_at']

class TransactionAttachmentSerializer(serializers.ModelSerializer):
    uploaded_by = UserSerializer(read_only=True)
    
    class Meta:
        model = TransactionAttachment
        fields = ['id', 'file', 'file_type', 'uploaded_by', 'uploaded_at']
        read_only_fields = ['id', 'file_type', 'uploaded_by', 'uploaded_at']

class TransactionHistorySerializer(serializers.ModelSerializer):
    changed_by = UserSerializer(read_only=True)
    
    class Meta:
        model = TransactionHistory
        fields = ['id', 'change_type', 'old_values', 'new_values', 'change_reason', 'changed_by', 'changed_at']
        read_only_fields = ['id', 'changed_by', 'changed_at']

class TransactionSerializer(serializers.ModelSerializer):
    attachments = TransactionAttachmentSerializer(many=True, read_only=True)
    change_history = TransactionHistorySerializer(many=True, read_only=True)
    created_by = UserSerializer(read_only=True)
    approved_by = UserSerializer(read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    
    class Meta:
        model = Transaction
        fields = [
            'id', 'company', 'category', 'category_name', 'amount', 'description',
            'transaction_date', 'transaction_type', 'status', 'created_by', 'approved_by',
            'approved_at', 'rejection_reason', 'rejected_at', 'attachments', 'change_history',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'company', 'created_by', 'approved_by', 'approved_at', 'rejected_at', 'created_at', 'updated_at']

class TransactionCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = ['category', 'amount', 'description', 'transaction_date', 'transaction_type']
    
    def create(self, validated_data):
        validated_data['company'] = self.context['request'].user.company
        validated_data['created_by'] = self.context['request'].user
        validated_data['status'] = 'pending'
        return super().create(validated_data)

class TransactionApproveSerializer(serializers.Serializer):
    transaction_id = serializers.IntegerField()
    
    def validate_transaction_id(self, value):
        try:
            Transaction.objects.get(id=value)
        except Transaction.DoesNotExist:
            raise serializers.ValidationError("Transação não encontrada.")
        return value

class TransactionRejectSerializer(serializers.Serializer):
    transaction_id = serializers.IntegerField()
    reason = serializers.CharField(max_length=500)
    
    def validate_transaction_id(self, value):
        try:
            Transaction.objects.get(id=value)
        except Transaction.DoesNotExist:
            raise serializers.ValidationError("Transação não encontrada.")
        return value