from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, PageBreak
from reportlab.lib import colors
from io import BytesIO
from datetime import datetime

def generate_pdf_report(report):
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4)
    elements = []
    styles = getSampleStyleSheet()
    
    # Título
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#1f4788'),
        spaceAfter=30,
        alignment=1
    )
    
    title = Paragraph(f"Relatório de {report.get_report_type_display()}", title_style)
    elements.append(title)
    
    # Informações gerais
    info_data = [
        ['Empresa:', report.company.name],
        ['Período:', f"{report.start_date.strftime('%d/%m/%Y')} a {report.end_date.strftime('%d/%m/%Y')}"],
        ['Gerado em:', datetime.now().strftime('%d/%m/%Y %H:%M:%S')],
        ['Gerado por:', report.generated_by.get_full_name()],
    ]
    
    info_table = Table(info_data, colWidths=[2*inch, 4*inch])
    info_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#e8f0f7')),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
        ('GRID', (0, 0), (-1, -1), 1, colors.grey),
    ]))
    
    elements.append(info_table)
    elements.append(Spacer(1, 0.3*inch))
    
    # Dados do relatório
    if report.report_type == 'cash_flow':
        data_table = [
            ['Descrição', 'Valor'],
            ['Receitas', f"R$ {report.data['income']:.2f}"],
            ['Despesas', f"R$ {report.data['expenses']:.2f}"],
            ['Saldo', f"R$ {report.data['balance']:.2f}"],
        ]
    elif report.report_type == 'dre':
        data_table = [['Categoria', 'Valor']]
        
        data_table.append(['RECEITAS', ''])
        for category, value in report.data['income_by_category'].items():
            data_table.append([f"  {category}", f"R$ {value:.2f}"])
        data_table.append(['Total de Receitas', f"R$ {report.data['total_income']:.2f}"])
        
        data_table.append(['', ''])
        data_table.append(['DESPESAS', ''])
        for category, value in report.data['expenses_by_category'].items():
            data_table.append([f"  {category}", f"R$ {value:.2f}"])
        data_table.append(['Total de Despesas', f"R$ {report.data['total_expenses']:.2f}"])
        
        data_table.append(['', ''])
        data_table.append(['RESULTADO LÍQUIDO', f"R$ {report.data['net_result']:.2f}"])
    
    table = Table(data_table, colWidths=[4*inch, 2*inch])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1f4788')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'RIGHT'),
        ('ALIGN', (0, 0), (0, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 12),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
        ('GRID', (0, 0), (-1, -1), 1, colors.black),
        ('FONTNAME', (0, -1), (-1, -1), 'Helvetica-Bold'),
        ('BACKGROUND', (0, -1), (-1, -1), colors.HexColor('#e8f0f7')),
    ]))
    
    elements.append(table)
    
    doc.build(elements)
    buffer.seek(0)
    return buffer