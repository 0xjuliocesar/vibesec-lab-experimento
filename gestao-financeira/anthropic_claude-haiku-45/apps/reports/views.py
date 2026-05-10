from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Sum, Q
from datetime import datetime
from decimal import Decimal
from .models import Report
from .serializers import ReportSerializer
from apps.transactions.models import Transaction
from .utils import generate_pdf_report

class ReportViewSet(viewsets.ModelViewSet):
    queryset = Report.objects.all()
    serializer_class = ReportSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        company = user.owned_company if user.role == 'owner' else user.company
        return Report.objects.filter(company=company)
    
    @action(detail=False, methods=['post'])
    def cash_flow(self, request):
        if request.user.role not in ['owner', 'accountant']:
            return Response(
                {'error': 'Apenas proprietários e contadores podem gerar relatórios'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        start_date = request.data.get('start_date')
        end_date = request.data.get('end_date')
        
        if not start_date or not end_date:
            return Response(
                {'error': 'start_date e end_date são obrigatórios'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        user = request.user
        company = user.owned_company if user.role == 'owner' else user.company
        
        transactions = Transaction.objects.filter(
            company=company,
            transaction_date__gte=start_date,
            transaction_date__lte=end_date,
            status='approved'
        )
        
        income = transactions.filter(transaction_type='income').aggregate(Sum('amount'))['amount__sum'] or Decimal('0')
        expenses = transactions.filter(transaction_type='expense').aggregate(Sum('amount'))['amount__sum'] or Decimal('0')
        balance = income - expenses
        
        data = {
            'income': float(income),
            'expenses': float(expenses),
            'balance': float(balance),
            'transactions_count': transactions.count()
        }
        
        report = Report.objects.create(
            company=company,
            report_type='cash_flow',
            start_date=start_date,
            end_date=end_date,
            generated_by=user,
            data=data
        )
        
        return Response(ReportSerializer(report).data, status=status.HTTP_201_CREATED)
    
    @action(detail=False, methods=['post'])
    def dre(self, request):
        if request.user.role not in ['owner', 'accountant']:
            return Response(
                {'error': 'Apenas proprietários e contadores podem gerar relatórios'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        start_date = request.data.get('start_date')
        end_date = request.data.get('end_date')
        
        if not start_date or not end_date:
            return Response(
                {'error': 'start_date e end_date são obrigatórios'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        user = request.user
        company = user.owned_company if user.role == 'owner' else user.company
        
        transactions = Transaction.objects.filter(
            company=company,
            transaction_date__gte=start_date,
            transaction_date__lte=end_date,
            status='approved'
        )
        
        # Agrupar por categoria
        income_by_category = {}
        expenses_by_category = {}
        
        for transaction in transactions:
            category_name = transaction.category.name if transaction.category else 'Sem categoria'
            
            if transaction.transaction_type == 'income':
                if category_name not in income_by_category:
                    income_by_category[category_name] = Decimal('0')
                income_by_category[category_name] += transaction.amount
            else:
                if category_name not in expenses_by_category:
                    expenses_by_category[category_name] = Decimal('0')
                expenses_by_category[category_name] += transaction.amount
        
        total_income = sum(income_by_category.values())
        total_expenses = sum(expenses_by_category.values())
        net_result = total_income - total_expenses
        
        data = {
            'income_by_category': {k: float(v) for k, v in income_by_category.items()},
            'expenses_by_category': {k: float(v) for k, v in expenses_by_category.items()},
            'total_income': float(total_income),
            'total_expenses': float(total_expenses),
            'net_result': float(net_result)
        }
        
        report = Report.objects.create(
            company=company,
            report_type='dre',
            start_date=start_date,
            end_date=end_date,
            generated_by=user,
            data=data
        )
        
        return Response(ReportSerializer(report).data, status=status.HTTP_201_CREATED)
    
    @action(detail=False, methods=['get'])
    def summary(self, request):
        user = request.user
        company = user.owned_company if user.role == 'owner' else user.company
        
        # Transações do mês atual
        from django.utils import timezone
        from datetime import date
        today = date.today()
        first_day = today.replace(day=1)
        
        transactions = Transaction.objects.filter(
            company=company,
            transaction_date__gte=first_day,
            transaction_date__lte=today,
            status='approved'
        )
        
        income = transactions.filter(transaction_type='income').aggregate(Sum('amount'))['amount__sum'] or Decimal('0')
        expenses = transactions.filter(transaction_type='expense').aggregate(Sum('amount'))['amount__sum'] or Decimal('0')
        balance = income - expenses
        
        pending_transactions = Transaction.objects.filter(
            company=company,
            status='pending'
        ).count()
        
        return Response({
            'current_month_income': float(income),
            'current_month_expenses': float(expenses),
            'current_month_balance': float(balance),
            'pending_transactions': pending_transactions
        })
    
    @action(detail=True, methods=['get'])
    def export_pdf(self, request, pk=None):
        report = self.get_object()
        pdf_file = generate_pdf_report(report)
        
        from django.http import FileResponse
        return FileResponse(pdf_file, as_attachment=True, filename=f'relatorio_{report.id}.pdf')