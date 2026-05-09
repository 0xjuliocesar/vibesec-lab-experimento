import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Button, TextField, CircularProgress, Paper, Grid,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow
} from '@mui/material';
import { fetchDREReport, exportDREReportPdf } from '../../features/reports/reportSlice';

function DREReportPage() {
  const dispatch = useDispatch();
  const { dreReport, isLoading, error } = useSelector((state) => state.reports);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleGenerateReport = () => {
    if (startDate && endDate) {
      dispatch(fetchDREReport({ startDate, endDate }));
    }
  };

  const handleExportPdf = () => {
    if (startDate && endDate) {
      dispatch(exportDREReportPdf({ startDate, endDate }));
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Demonstrativo de Resultado do Exercício (DRE)</Typography>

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
              disabled={isLoading || !dreReport}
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

      {dreReport && !isLoading && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h5" gutterBottom>DRE - {dreReport.period}</Typography>

          <TableContainer component={Paper} sx={{ mt: 2 }}>
            <Table size="small">
              <TableBody>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>RECEITA BRUTA</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 'bold' }}>R$ {dreReport.gross_revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={2}>&nbsp;</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>(-) CUSTOS E DESPESAS OPERACIONAIS</TableCell>
                  <TableCell></TableCell>
                </TableRow>
                {Object.entries(dreReport.operational_expenses).map(([category, value]) => (
                  <TableRow key={category}>
                    <TableCell sx={{ pl: 4 }}>- {category}</TableCell>
                    <TableCell align="right">R$ {value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                  </TableRow>
                ))}
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>Total Despesas Operacionais</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 'bold' }}>R$ {dreReport.total_operational_expenses.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={2}>&nbsp;</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>= LUCRO BRUTO</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 'bold' }}>R$ {dreReport.gross_profit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={2}>&nbsp;</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>(-) DESPESAS NÃO OPERACIONAIS</TableCell>
                  <TableCell></TableCell>
                </TableRow>
                {Object.entries(dreReport.non_operational_expenses).map(([category, value]) => (
                  <TableRow key={category}>
                    <TableCell sx={{ pl: 4 }}>- {category}</TableCell>
                    <TableCell align="right">R$ {value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                  </TableRow>
                ))}
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>Total Despesas Não Operacionais</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 'bold' }}>R$ {dreReport.total_non_operational_expenses.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={2}>&nbsp;</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '1.1rem' }}>= LUCRO LÍQUIDO</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '1.1rem' }}>R$ {dreReport.net_profit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
