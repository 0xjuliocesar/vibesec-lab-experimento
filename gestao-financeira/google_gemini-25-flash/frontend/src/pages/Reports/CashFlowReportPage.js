import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Button, TextField, CircularProgress, Paper, Grid,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow
} from '@mui/material';
import { format } from 'date-fns';
import { fetchCashFlowReport, exportCashFlowReportPdf } from '../../features/reports/reportSlice';

function CashFlowReportPage() {
  const dispatch = useDispatch();
  const { cashFlowReport, isLoading, error } = useSelector((state) => state.reports);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleGenerateReport = () => {
    if (startDate && endDate) {
      dispatch(fetchCashFlowReport({ startDate, endDate }));
    }
  };

  const handleExportPdf = () => {
    if (startDate && endDate) {
      dispatch(exportCashFlowReportPdf({ startDate, endDate }));
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Relatório de Fluxo de Caixa</Typography>

      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>Selecionar Período</Typography>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              label="Data de Início"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              label="Data de Fim"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <Button
              variant="contained"
              onClick={handleGenerateReport}
              disabled={isLoading || !startDate || !endDate}
              sx={{ mr: 1 }}
            >
              {isLoading ? <CircularProgress size={24} /> : 'Gerar Relatório'}
            </Button>
            <Button
              variant="outlined"
              onClick={handleExportPdf}
              disabled={isLoading || !cashFlowReport}
            >
              Exportar PDF
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {isLoading && (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
          <CircularProgress />
        </Box>
      )}

      {error && <Typography color="error">Erro ao gerar relatório: {error}</Typography>}

      {cashFlowReport && !isLoading && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h5" gutterBottom>Resumo do Fluxo de Caixa</Typography>
          <Typography variant="subtitle1">Período: {cashFlowReport.period}</Typography>
          <Typography variant="h6" sx={{ mt: 2 }}>Total de Receitas: R$ {cashFlowReport.total_revenues.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Typography>
          <Typography variant="h6">Total de Despesas: R$ {cashFlowReport.total_expenses.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Typography>
          <Typography variant="h5" sx={{ mt: 2, fontWeight: 'bold' }}>Fluxo de Caixa Líquido: R$ {cashFlowReport.net_cash_flow.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Typography>

          <Typography variant="h6" sx={{ mt: 4 }}>Detalhes das Receitas</Typography>
          {cashFlowReport.revenues_list.length > 0 ? (
            <TableContainer component={Paper} sx={{ mt: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Data</TableCell>
                    <TableCell>Categoria</TableCell>
                    <TableCell>Descrição</TableCell>
                    <TableCell align="right">Valor</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {cashFlowReport.revenues_list.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell>{format(new Date(entry.entry_date), 'dd/MM/yyyy')}</TableCell>
                      <TableCell>{entry.category_name}</TableCell>
                      <TableCell>{entry.description}</TableCell>
                      <TableCell align="right">R$ {entry.value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Typography sx={{ mt: 2 }}>Nenhuma receita encontrada para o período.</Typography>
          )}

          <Typography variant="h6" sx={{ mt: 4 }}>Detalhes das Despesas</Typography>
          {cashFlowReport.expenses_list.length > 0 ? (
            <TableContainer component={Paper} sx={{ mt: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Data</TableCell>
                    <TableCell>Categoria</TableCell>
                    <TableCell>Descrição</TableCell>
                    <TableCell align="right">Valor</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {cashFlowReport.expenses_list.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell>{format(new Date(entry.entry_date), 'dd/MM/yyyy')}</TableCell>
                      <TableCell>{entry.category_name}</TableCell>
                      <TableCell>{entry.description}</TableCell>
                      <TableCell align="right">R$ {entry.value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Typography sx={{ mt: 2 }}>Nenhuma despesa encontrada para o período.</Typography>
          )}
        </Paper>
      )}
    </Box>
  );
}

export default CashFlowReportPage;
