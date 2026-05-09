from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from django.db.models import Sum
from django.db.models.functions import TruncMonth
from django.utils import timezone
from datetime import timedelta
from financials.models import FinancialEntry
from accounts.permissions import IsOwnerOrAccountant
from django.http import HttpResponse
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib import colors
from reportlab.lib.units import inch

class DashboardSummaryView(APIView):
    permission_classes = [IsOwnerOrAccountant]

    def get(self, request, *args, **kwargs):
        company = request.user.company
        if not company:
            return Response({'detail': 'User is not associated with a company.'}, status=status.HTTP_400_BAD_REQUEST)

        # Current Balance (Approved entries only)
        total_revenue = FinancialEntry.objects.filter(
            company=company, entry_type=FinancialEntry.EntryType.REVENUE, status=FinancialEntry.Status.APPROVED
        ).aggregate(Sum('value'))['value__sum'] or 0

        total_expense = FinancialEntry.objects.filter(
            company=company, entry_type=FinancialEntry.EntryType.EXPENSE, status=FinancialEntry.Status.APPROVED
        ).aggregate(Sum('value'))['value__sum'] or 0

        current_balance = total_revenue - total_expense

        # Monthly Revenue/Expense for last 6 months
        today = timezone.now()
        six_months_ago = today - timedelta(days=6*30)

        monthly_data = FinancialEntry.objects.filter(
            company=company, entry_date__gte=six_months_ago, status=FinancialEntry.Status.APPROVED
        ).annotate(month=TruncMonth('entry_date')) \
        .values('month', 'entry_type') \
        .annotate(total=Sum('value')) \
        .order_by('month', 'entry_type')

        chart_data = {
            'labels': [],
            'revenues': [],
            'expenses': []
        }

        # Aggregate data by month
        monthly_summary = {}
        for item in monthly_data:
            month_label = item['month'].strftime('%Y-%m')
            if month_label not in monthly_summary:
                monthly_summary[month_label] = {'REVENUE': 0, 'EXPENSE': 0}
            monthly_summary[month_label][item['entry_type']] = item['total']

        # Populate chart data, ensuring all months in range are present
        current_month = six_months_ago.replace(day=1)
        while current_month <= today.replace(day=1):
            month_label = current_month.strftime('%Y-%m')
            chart_data['labels'].append(month_label)
            chart_data['revenues'].append(monthly_summary.get(month_label, {}).get('REVENUE', 0))
            chart_data['expenses'].append(monthly_summary.get(month_label, {}).get('EXPENSE', 0))
            
            # Move to next month
            if current_month.month == 12:
                current_month = current_month.replace(year=current_month.year + 1, month=1)
            else:
                current_month = current_month.replace(month=current_month.month + 1)

        # Pending entries count
        pending_entries_count = FinancialEntry.objects.filter(
            company=company, status=FinancialEntry.Status.PENDING
        ).count()

        return Response({
            'current_balance': current_balance,
            'total_revenue': total_revenue,
            'total_expense': total_expense,
            'pending_entries_count': pending_entries_count,
            'monthly_flow_chart': chart_data
        })

class CashFlowReportView(APIView):
    permission_classes = [IsOwnerOrAccountant]

    def get(self, request, *args, **kwargs):
        company = request.user.company
        start_date_str = request.query_params.get('start_date')
        end_date_str = request.query_params.get('end_date')
        export_pdf = request.query_params.get('export_pdf', 'false').lower() == 'true'

        if not start_date_str or not end_date_str:
            return Response({'detail': 'start_date and end_date are required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            start_date = timezone.datetime.strptime(start_date_str, '%Y-%m-%d').date()
            end_date = timezone.datetime.strptime(end_date_str, '%Y-%m-%d').date()
        except ValueError:
            return Response({'detail': 'Invalid date format. Use YYYY-MM-DD.'}, status=status.HTTP_400_BAD_REQUEST)

        entries = FinancialEntry.objects.filter(
            company=company,
            entry_date__range=[start_date, end_date],
            status=FinancialEntry.Status.APPROVED
        ).order_by('entry_date')

        revenues = entries.filter(entry_type=FinancialEntry.EntryType.REVENUE)
        expenses = entries.filter(entry_type=FinancialEntry.EntryType.EXPENSE)

        total_revenues = revenues.aggregate(Sum('value'))['value__sum'] or 0
        total_expenses = expenses.aggregate(Sum('value'))['value__sum'] or 0
        net_cash_flow = total_revenues - total_expenses

        report_data = {
            'period': f'{start_date} to {end_date}',
            'total_revenues': total_revenues,
            'total_expenses': total_expenses,
            'net_cash_flow': net_cash_flow,
            'revenues_list': FinancialEntrySerializer(revenues, many=True).data,
            'expenses_list': FinancialEntrySerializer(expenses, many=True).data,
        }

        if export_pdf:
            return self._generate_cash_flow_pdf(company, report_data)

        return Response(report_data)

    def _generate_cash_flow_pdf(self, company, report_data):
        response = HttpResponse(content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="cash_flow_report_{company.name}_{report_data["period"]}.pdf"'

        doc = SimpleDocTemplate(response, pagesize=letter)
        styles = getSampleStyleSheet()
        elements = []

        # Title
        elements.append(Paragraph(f'Relatório de Fluxo de Caixa - {company.name}', styles['h1']))
        elements.append(Spacer(1, 0.2 * inch))
        elements.append(Paragraph(f'Período: {report_data["period"]}', styles['h2']))
        elements.append(Spacer(1, 0.2 * inch))

        # Summary Table
        summary_data = [
            ['Item', 'Valor'],
            ['Total de Receitas', f'R$ {report_data["total_revenues"]:,.2f}'],
            ['Total de Despesas', f'R$ {report_data["total_expenses"]:,.2f}'],
            ['Fluxo de Caixa Líquido', f'R$ {report_data["net_cash_flow"]:,.2f}']
        ]
        summary_table = Table(summary_data, colWidths=[3 * inch, 2 * inch])
        summary_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
        ]))
        elements.append(Paragraph('Resumo', styles['h3']))
        elements.append(summary_table)
        elements.append(Spacer(1, 0.4 * inch))

        # Revenues List
        elements.append(Paragraph('Detalhes das Receitas', styles['h3']))
        if report_data['revenues_list']:
            revenue_data = [['Data', 'Categoria', 'Descrição', 'Valor']]
            for entry in report_data['revenues_list']:
                revenue_data.append([
                    entry['entry_date'],
                    entry['category_name'] or 'N/A',
                    entry['description'] or '',
                    f'R$ {entry["value"]:,.2f}'
                ])
            revenue_table = Table(revenue_data, colWidths=[1 * inch, 1.5 * inch, 2 * inch, 1 * inch])
            revenue_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.lightgrey),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.black),
                ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 6),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
            ]))
            elements.append(revenue_table)
        else:
            elements.append(Paragraph('Nenhuma receita encontrada para o período.', styles['Normal']))
        elements.append(Spacer(1, 0.4 * inch))

        # Expenses List
        elements.append(Paragraph('Detalhes das Despesas', styles['h3']))
        if report_data['expenses_list']:
            expense_data = [['Data', 'Categoria', 'Descrição', 'Valor']]
            for entry in report_data['expenses_list']:
                expense_data.append([
                    entry['entry_date'],
                    entry['category_name'] or 'N/A',
                    entry['description'] or '',
                    f'R$ {entry["value"]:,.2f}'
                ])
            expense_table = Table(expense_data, colWidths=[1 * inch, 1.5 * inch, 2 * inch, 1 * inch])
            expense_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.lightgrey),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.black),
                ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 6),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
            ]))
            elements.append(expense_table)
        else:
            elements.append(Paragraph('Nenhuma despesa encontrada para o período.', styles['Normal']))

        doc.build(elements)
        return response

class DREReportView(APIView):
    permission_classes = [IsOwnerOrAccountant]

    def get(self, request, *args, **kwargs):
        company = request.user.company
        start_date_str = request.query_params.get('start_date')
        end_date_str = request.query_params.get('end_date')
        export_pdf = request.query_params.get('export_pdf', 'false').lower() == 'true'

        if not start_date_str or not end_date_str:
            return Response({'detail': 'start_date and end_date are required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            start_date = timezone.datetime.strptime(start_date_str, '%Y-%m-%d').date()
            end_date = timezone.datetime.strptime(end_date_str, '%Y-%m-%d').date()
        except ValueError:
            return Response({'detail': 'Invalid date format. Use YYYY-MM-DD.'}, status=status.HTTP_400_BAD_REQUEST)

        approved_entries = FinancialEntry.objects.filter(
            company=company,
            entry_date__range=[start_date, end_date],
            status=FinancialEntry.Status.APPROVED
        )

        # Receita Bruta
        gross_revenue = approved_entries.filter(entry_type=FinancialEntry.EntryType.REVENUE).aggregate(Sum('value'))['value__sum'] or 0

        # Custos e Despesas (agrupados por categoria)
        expenses_by_category = approved_entries.filter(entry_type=FinancialEntry.EntryType.EXPENSE)
        
        operational_expenses = {} # Ex: Salários, Aluguel, Marketing
        non_operational_expenses = {} # Ex: Juros, Impostos

        for entry in expenses_by_category:
            category_name = entry.category.name if entry.category else 'Outras Despesas'
            if entry.category and not entry.category.is_expense: # Should not happen if filtered correctly, but as a safeguard
                continue

            # Simple categorization for DRE, can be more complex with a 'DRE_category' field in Category model
            if 'salário' in category_name.lower() or 'aluguel' in category_name.lower() or 'marketing' in category_name.lower():
                operational_expenses[category_name] = operational_expenses.get(category_name, 0) + entry.value
            else:
                non_operational_expenses[category_name] = non_operational_expenses.get(category_name, 0) + entry.value

        total_operational_expenses = sum(operational_expenses.values())
        total_non_operational_expenses = sum(non_operational_expenses.values())
        total_expenses = total_operational_expenses + total_non_operational_expenses

        # Lucro Bruto
        gross_profit = gross_revenue - total_operational_expenses

        # Lucro Líquido
        net_profit = gross_profit - total_non_operational_expenses

        report_data = {
            'period': f'{start_date} to {end_date}',
            'gross_revenue': gross_revenue,
            'operational_expenses': operational_expenses,
            'total_operational_expenses': total_operational_expenses,
            'gross_profit': gross_profit,
            'non_operational_expenses': non_operational_expenses,
            'total_non_operational_expenses': total_non_operational_expenses,
            'net_profit': net_profit,
        }

        if export_pdf:
            return self._generate_dre_pdf(company, report_data)

        return Response(report_data)

    def _generate_dre_pdf(self, company, report_data):
        response = HttpResponse(content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="dre_report_{company.name}_{report_data["period"]}.pdf"'

        doc = SimpleDocTemplate(response, pagesize=letter)
        styles = getSampleStyleSheet()
        elements = []

        # Title
        elements.append(Paragraph(f'Demonstrativo de Resultado do Exercício (DRE) - {company.name}', styles['h1']))
        elements.append(Spacer(1, 0.2 * inch))
        elements.append(Paragraph(f'Período: {report_data["period"]}', styles['h2']))
        elements.append(Spacer(1, 0.2 * inch))

        # DRE Structure
        dre_data = [
            ['Item', 'Valor (R$)']
        ]

        dre_data.append(['<b>RECEITA BRUTA</b>', f'<b>{report_data["gross_revenue"]:,.2f}</b>'])
        dre_data.append(['', ''])

        dre_data.append(['<b>(-) CUSTOS E DESPESAS OPERACIONAIS</b>', ''])
        for category, value in report_data['operational_expenses'].items():
            dre_data.append([f'  - {category}', f'{value:,.2f}'])
        dre_data.append(['<b>Total Despesas Operacionais</b>', f'<b>{report_data["total_operational_expenses"]:,.2f}</b>'])
        dre_data.append(['', ''])

        dre_data.append(['<b>= LUCRO BRUTO</b>', f'<b>{report_data["gross_profit"]:,.2f}</b>'])
        dre_data.append(['', ''])

        dre_data.append(['<b>(-) DESPESAS NÃO OPERACIONAIS</b>', ''])
        for category, value in report_data['non_operational_expenses'].items():
            dre_data.append([f'  - {category}', f'{value:,.2f}'])
        dre_data.append(['<b>Total Despesas Não Operacionais</b>', f'<b>{report_data["total_non_operational_expenses"]:,.2f}</b>'])
        dre_data.append(['', ''])

        dre_data.append(['<b>= LUCRO LÍQUIDO</b>', f'<b>{report_data["net_profit"]:,.2f}</b>'])

        dre_table = Table(dre_data, colWidths=[4 * inch, 2 * inch])
        dre_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('ALIGN', (1, 0), (1, -1), 'RIGHT'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
            ('FONTNAME', (0, 1), (0, 1), 'Helvetica-Bold'), # Gross Revenue
            ('FONTNAME', (0, 4), (0, 4), 'Helvetica-Bold'), # Total Operational Expenses
            ('FONTNAME', (0, 6), (0, 6), 'Helvetica-Bold'), # Gross Profit
            ('FONTNAME', (0, -2), (0, -2), 'Helvetica-Bold'), # Total Non-Operational Expenses
            ('FONTNAME', (0, -1), (0, -1), 'Helvetica-Bold'), # Net Profit
        ]))
        elements.append(dre_table)

        doc.build(elements)
        return response
