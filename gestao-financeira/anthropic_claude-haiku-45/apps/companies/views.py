from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from .models import Company, BankAccount, BankStatement
from .serializers import CompanySerializer, CompanyCreateSerializer, BankAccountSerializer, BankStatementSerializer

class CompanyViewSet(viewsets.ModelViewSet):
    queryset = Company.objects.all()
    serializer_class = CompanySerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'owner':
            return Company.objects.filter(owner=user)
        return Company.objects.filter(id=user.company_id)
    
    def get_serializer_class(self):
        if self.action == 'create':
            return CompanyCreateSerializer
        return CompanySerializer
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            company = serializer.save()
            request.user.company = company
            request.user.save()
            return Response(CompanySerializer(company).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['get'])
    def my_company(self, request):
        try:
            if request.user.role == 'owner':
                company = request.user.owned_company
            else:
                company = request.user.company
            serializer = self.get_serializer(company)
            return Response(serializer.data)
        except Company.DoesNotExist:
            return Response({'error': 'Empresa não encontrada'}, status=status.HTTP_404_NOT_FOUND)

class BankAccountViewSet(viewsets.ModelViewSet):
    queryset = BankAccount.objects.all()
    serializer_class = BankAccountSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'owner':
            return BankAccount.objects.filter(company=user.owned_company)
        return BankAccount.objects.filter(company=user.company)
    
    def perform_create(self, serializer):
        user = self.request.user
        company = user.owned_company if user.role == 'owner' else user.company
        serializer.save(company=company)

class BankStatementViewSet(viewsets.ModelViewSet):
    queryset = BankStatement.objects.all()
    serializer_class = BankStatementSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'owner':
            return BankStatement.objects.filter(bank_account__company=user.owned_company)
        return BankStatement.objects.filter(bank_account__company=user.company)
    
    @action(detail=False, methods=['post'])
    def reconcile(self, request):
        statement_id = request.data.get('statement_id')
        try:
            statement = BankStatement.objects.get(id=statement_id)
            statement.is_reconciled = True
            statement.reconciled_by = request.user
            statement.reconciled_at = timezone.now()
            statement.save()
            return Response(BankStatementSerializer(statement).data)
        except BankStatement.DoesNotExist:
            return Response({'error': 'Extrato não encontrado'}, status=status.HTTP_404_NOT_FOUND)