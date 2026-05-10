from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from django.db.models import Q
from .models import Transaction, TransactionCategory, TransactionAttachment, TransactionHistory
from .serializers import (
    TransactionSerializer, TransactionCreateSerializer, TransactionCategorySerializer,
    TransactionAttachmentSerializer, TransactionHistorySerializer,
    TransactionApproveSerializer, TransactionRejectSerializer
)

class TransactionCategoryViewSet(viewsets.ModelViewSet):
    queryset = TransactionCategory.objects.all()
    serializer_class = TransactionCategorySerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        company = user.owned_company if user.role == 'owner' else user.company
        return TransactionCategory.objects.filter(company=company)
    
    def perform_create(self, serializer):
        user = self.request.user
        company = user.owned_company if user.role == 'owner' else user.company
        serializer.save(company=company)

class TransactionViewSet(viewsets.ModelViewSet):
    queryset = Transaction.objects.all()
    serializer_class = TransactionSerializer
    permission_classes = [IsAuthenticated]
    filterset_fields = ['status', 'transaction_type', 'category', 'transaction_date']
    search_fields = ['description']
    ordering_fields = ['transaction_date', 'amount', 'created_at']
    ordering = ['-transaction_date']
    
    def get_queryset(self):
        user = self.request.user
        company = user.owned_company if user.role == 'owner' else user.company
        return Transaction.objects.filter(company=company)
    
    def get_serializer_class(self):
        if self.action == 'create':
            return TransactionCreateSerializer
        return TransactionSerializer
    
    def create(self, request, *args, **kwargs):
        if request.user.role not in ['owner', 'operator']:
            return Response(
                {'error': 'Apenas proprietários e operadores podem criar transações'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            transaction = serializer.save()
            
            # Registrar no histórico
            TransactionHistory.objects.create(
                transaction=transaction,
                changed_by=request.user,
                change_type='created',
                new_values={
                    'amount': str(transaction.amount),
                    'description': transaction.description,
                    'transaction_type': transaction.transaction_type
                }
            )
            
            return Response(TransactionSerializer(transaction).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['post'])
    def approve(self, request):
        if request.user.role != 'accountant':
            return Response(
                {'error': 'Apenas contadores podem aprovar transações'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = TransactionApproveSerializer(data=request.data)
        if serializer.is_valid():
            transaction = Transaction.objects.get(id=serializer.validated_data['transaction_id'])
            
            if transaction.status != 'pending':
                return Response(
                    {'error': 'Apenas transações pendentes podem ser aprovadas'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            transaction.status = 'approved'
            transaction.approved_by = request.user
            transaction.approved_at = timezone.now()
            transaction.save()
            
            # Registrar no histórico
            TransactionHistory.objects.create(
                transaction=transaction,
                changed_by=request.user,
                change_type='approved',
                new_values={'status': 'approved'}
            )
            
            return Response(TransactionSerializer(transaction).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['post'])
    def reject(self, request):
        if request.user.role != 'accountant':
            return Response(
                {'error': 'Apenas contadores podem rejeitar transações'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = TransactionRejectSerializer(data=request.data)
        if serializer.is_valid():
            transaction = Transaction.objects.get(id=serializer.validated_data['transaction_id'])
            
            if transaction.status != 'pending':
                return Response(
                    {'error': 'Apenas transações pendentes podem ser rejeitadas'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            transaction.status = 'rejected'
            transaction.rejection_reason = serializer.validated_data['reason']
            transaction.rejected_at = timezone.now()
            transaction.save()
            
            # Registrar no histórico
            TransactionHistory.objects.create(
                transaction=transaction,
                changed_by=request.user,
                change_type='rejected',
                change_reason=serializer.validated_data['reason'],
                new_values={'status': 'rejected'}
            )
            
            return Response(TransactionSerializer(transaction).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['post'])
    def upload_attachment(self, request, pk=None):
        transaction = self.get_object()
        
        if 'file' not in request.FILES:
            return Response({'error': 'Arquivo não fornecido'}, status=status.HTTP_400_BAD_REQUEST)
        
        file = request.FILES['file']
        attachment = TransactionAttachment.objects.create(
            transaction=transaction,
            file=file,
            uploaded_by=request.user
        )
        
        return Response(TransactionAttachmentSerializer(attachment).data, status=status.HTTP_201_CREATED)
    
    @action(detail=True, methods=['get'])
    def history(self, request, pk=None):
        transaction = self.get_object()
        history = transaction.change_history.all()
        serializer = TransactionHistorySerializer(history, many=True)
        return Response(serializer.data)