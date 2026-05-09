from rest_framework import viewsets, status, generics
from rest_framework.response import Response
from rest_framework.decorators import action
from django_filters.rest_framework import DjangoFilterBackend
from .models import Category, FinancialEntry, BankStatement, Reconciliation
from .serializers import CategorySerializer, FinancialEntrySerializer, FinancialEntryApprovalSerializer, BankStatementSerializer, ReconciliationSerializer
from accounts.permissions import IsOwnerOrAccountant, IsOwnerOrAccountantOrOperator, IsOperator, IsAccountant
from .filters import FinancialEntryFilter

class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    permission_classes = [IsOwnerOrAccountant]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['is_expense']

    def get_queryset(self):
        return Category.objects.filter(company=self.request.user.company)

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)

class FinancialEntryViewSet(viewsets.ModelViewSet):
    serializer_class = FinancialEntrySerializer
    filter_backends = [DjangoFilterBackend]
    filterset_class = FinancialEntryFilter

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            if self.request.user.role == 'OPERATOR':
                self.permission_classes = [IsOperator]
            elif self.request.user.role == 'ACCOUNTANT':
                self.permission_classes = [IsAccountant]
            elif self.request.user.role == 'OWNER':
                self.permission_classes = [IsOwnerOrAccountantOrOperator]
        else:
            self.permission_classes = [IsOwnerOrAccountantOrOperator]
        return [permission() for permission in self.permission_classes]

    def get_queryset(self):
        return FinancialEntry.objects.filter(company=self.request.user.company).select_related('category', 'created_by', 'approved_by').prefetch_related('history')

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company, created_by=self.request.user)

    def perform_update(self, serializer):
        # Ensure only operator can update non-approved entries, and accountant can approve/reject
        instance = self.get_object()
        user = self.request.user

        if instance.status == FinancialEntry.Status.APPROVED and user.role == 'OPERATOR':
            raise Response({'detail': 'Approved entries cannot be modified by operators.'}, status=status.HTTP_403_FORBIDDEN)

        serializer.save(approved_by=user if user.role == 'ACCOUNTANT' else None)

    @action(detail=True, methods=['post'], permission_classes=[IsAccountant])
    def approve(self, request, pk=None):
        entry = self.get_object()
        serializer = FinancialEntryApprovalSerializer(entry, data={'status': FinancialEntry.Status.APPROVED}, partial=True, context={'request': request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(FinancialEntrySerializer(entry).data)

    @action(detail=True, methods=['post'], permission_classes=[IsAccountant])
    def reject(self, request, pk=None):
        entry = self.get_object()
        serializer = FinancialEntryApprovalSerializer(entry, data={'status': FinancialEntry.Status.REJECTED}, partial=True, context={'request': request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(FinancialEntrySerializer(entry).data)

class BankStatementViewSet(viewsets.ModelViewSet):
    serializer_class = BankStatementSerializer
    permission_classes = [IsAccountant]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['statement_date']

    def get_queryset(self):
        return BankStatement.objects.filter(company=self.request.user.company).select_related('uploaded_by')

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company, uploaded_by=self.request.user)

class ReconciliationViewSet(viewsets.ModelViewSet):
    serializer_class = ReconciliationSerializer
    permission_classes = [IsAccountant]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['bank_statement', 'financial_entry']

    def get_queryset(self):
        return Reconciliation.objects.filter(bank_statement__company=self.request.user.company).select_related('bank_statement', 'financial_entry', 'reconciled_by')

    def perform_create(self, serializer):
        # Ensure financial entry and bank statement belong to the same company
        bank_statement = serializer.validated_data['bank_statement']
        financial_entry = serializer.validated_data['financial_entry']

        if bank_statement.company != self.request.user.company or financial_entry.company != self.request.user.company:
            return Response({'detail': 'Bank statement and financial entry must belong to your company.'}, status=status.HTTP_400_BAD_REQUEST)

        serializer.save(reconciled_by=self.request.user)
