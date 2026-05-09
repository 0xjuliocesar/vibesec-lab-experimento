from rest_framework import serializers
from .models import Category, FinancialEntry, BankStatement, Reconciliation, FinancialEntryHistory
from accounts.serializers import UserSerializer

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ('id', 'name', 'is_expense')
        read_only_fields = ('company',)

class FinancialEntryHistorySerializer(serializers.ModelSerializer):
    changed_by = UserSerializer(read_only=True)

    class Meta:
        model = FinancialEntryHistory
        fields = ('id', 'field_name', 'old_value', 'new_value', 'changed_by', 'changed_at')

class FinancialEntrySerializer(serializers.ModelSerializer):
    created_by = UserSerializer(read_only=True)
    approved_by = UserSerializer(read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    history = FinancialEntryHistorySerializer(many=True, read_only=True)

    class Meta:
        model = FinancialEntry
        fields = (
            'id', 'entry_type', 'value', 'category', 'category_name', 'description', 
            'entry_date', 'attachment', 'status', 'created_by', 'approved_by', 
            'created_at', 'updated_at', 'history'
        )
        read_only_fields = ('company', 'created_by', 'approved_by', 'status', 'history')

    def create(self, validated_data):
        validated_data['company'] = self.context['request'].user.company
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)

    def update(self, instance, validated_data):
        # Track changes for history
        for field, new_value in validated_data.items():
            old_value = getattr(instance, field)
            if old_value != new_value:
                FinancialEntryHistory.objects.create(
                    entry=instance,
                    field_name=field,
                    old_value=str(old_value),
                    new_value=str(new_value),
                    changed_by=self.context['request'].user
                )
        return super().update(instance, validated_data)

class FinancialEntryApprovalSerializer(serializers.ModelSerializer):
    class Meta:
        model = FinancialEntry
        fields = ('status',)

    def update(self, instance, validated_data):
        if 'status' in validated_data:
            new_status = validated_data['status']
            if new_status in [FinancialEntry.Status.APPROVED, FinancialEntry.Status.REJECTED]:
                instance.status = new_status
                instance.approved_by = self.context['request'].user
                FinancialEntryHistory.objects.create(
                    entry=instance,
                    field_name='status',
                    old_value=instance.status,
                    new_value=new_status,
                    changed_by=self.context['request'].user
                )
                instance.save()
                return instance
        raise serializers.ValidationError({'status': 'Invalid status for approval.'})

class BankStatementSerializer(serializers.ModelSerializer):
    uploaded_by = UserSerializer(read_only=True)

    class Meta:
        model = BankStatement
        fields = ('id', 'statement_date', 'initial_balance', 'final_balance', 'attachment', 'uploaded_by', 'uploaded_at')
        read_only_fields = ('company', 'uploaded_by')

    def create(self, validated_data):
        validated_data['company'] = self.context['request'].user.company
        validated_data['uploaded_by'] = self.context['request'].user
        return super().create(validated_data)

class ReconciliationSerializer(serializers.ModelSerializer):
    reconciled_by = UserSerializer(read_only=True)
    financial_entry_details = FinancialEntrySerializer(source='financial_entry', read_only=True)
    bank_statement_details = BankStatementSerializer(source='bank_statement', read_only=True)

    class Meta:
        model = Reconciliation
        fields = ('id', 'bank_statement', 'financial_entry', 'amount_reconciled', 'reconciled_by', 'reconciled_at', 'financial_entry_details', 'bank_statement_details')
        read_only_fields = ('reconciled_by',)

    def create(self, validated_data):
        validated_data['reconciled_by'] = self.context['request'].user
        return super().create(validated_data)
