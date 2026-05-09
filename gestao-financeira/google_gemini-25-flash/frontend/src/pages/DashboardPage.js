import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Typography, Grid, Paper, CircularProgress } from '@mui/material';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { fetchDashboardSummary } from '../features/reports/reportSlice';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function DashboardPage() {
  const dispatch = useDispatch();
  const { dashboardSummary, isLoading, error } = useSelector((state) => state.reports);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user && user.company) {
      dispatch(fetchDashboardSummary());
    }
  }, [dispatch, user]);

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Typography color="error">Erro ao carregar o dashboard: {error}</Typography>;
  }

  if (!dashboardSummary) {
    return <Typography>Nenhum dado de dashboard disponível.</Typography>;
  }

  const chartData = {
    labels: dashboardSummary.monthly_flow_chart.labels,
    datasets: [
      {
        label: 'Receitas',
        data: dashboardSummary.monthly_flow_chart.revenues,
        backgroundColor: 'rgba(75, 192, 192, 0.6)',
      },
      {
        label: 'Despesas',
        data: dashboardSummary.monthly_flow_chart.expenses,
        backgroundColor: 'rgba(255, 99, 132, 0.6)',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Fluxo de Caixa Mensal (Últimos 6 meses)',
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Mês',
        },
      },
      y: {
        title: {
          display: true,
          text: 'Valor (R$)',
        },
        beginAtZero: true,
      },
    },
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Dashboard Financeiro</Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 140 }}>
            <Typography variant="h6" color="primary">Saldo Atual</Typography>
            <Typography variant="h4" sx={{ mt: 1 }}>
              R$ {dashboardSummary.current_balance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 140 }}>
            <Typography variant="h6" color="success">Total de Receitas (Aprovadas)</Typography>
            <Typography variant="h4" sx={{ mt: 1 }}>
              R$ {dashboardSummary.total_revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 140 }}>
            <Typography variant="h6" color="error">Total de Despesas (Aprovadas)</Typography>
            <Typography variant="h4" sx={{ mt: 1 }}>
              R$ {dashboardSummary.total_expense.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 140 }}>
            <Typography variant="h6" color="warning">Lançamentos Pendentes</Typography>
            <Typography variant="h4" sx={{ mt: 1 }}>
              {dashboardSummary.pending_entries_count}
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 400 }}>
            <Bar data={chartData} options={chartOptions} />
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default DashboardPage;
