import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../../api/axios';
import { toast } from 'react-toastify';

const initialState = {
  dashboardSummary: null,
  cashFlowReport: null,
  dreReport: null,
  isLoading: false,
  error: null,
};

export const fetchDashboardSummary = createAsyncThunk(
  'reports/fetchDashboardSummary',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/reports/dashboard-summary/');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const fetchCashFlowReport = createAsyncThunk(
  'reports/fetchCashFlowReport',
  async ({ startDate, endDate }, { rejectWithValue }) => {
    try {
      const response = await axios.get('/reports/cash-flow/', {
        params: { start_date: startDate, end_date: endDate },
      });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const exportCashFlowReportPdf = createAsyncThunk(
  'reports/exportCashFlowReportPdf',
  async ({ startDate, endDate }, { rejectWithValue }) => {
    try {
      const response = await axios.get('/reports/cash-flow/', {
        params: { start_date: startDate, end_date: endDate, export_pdf: true },
        responseType: 'blob', // Important for downloading files
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `cash_flow_report_${startDate}_${endDate}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Relatório de Fluxo de Caixa exportado com sucesso!');
      return;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const fetchDREReport = createAsyncThunk(
  'reports/fetchDREReport',
  async ({ startDate, endDate }, { rejectWithValue }) => {
    try {
      const response = await axios.get('/reports/dre/', {
        params: { start_date: startDate, end_date: endDate },
      });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const exportDREReportPdf = createAsyncThunk(
  'reports/exportDREReportPdf',
  async ({ startDate, endDate }, { rejectWithValue }) => {
    try {
      const response = await axios.get('/reports/dre/', {
        params: { start_date: startDate, end_date: endDate, export_pdf: true },
        responseType: 'blob', // Important for downloading files
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `dre_report_${startDate}_${endDate}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Relatório DRE exportado com sucesso!');
      return;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

const reportSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {
    clearReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardSummary.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchDashboardSummary.fulfilled, (state, action) => {
        state.isLoading = false;
        state.dashboardSummary = action.payload;
        state.error = null;
      })
      .addCase(fetchDashboardSummary.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchCashFlowReport.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchCashFlowReport.fulfilled, (state, action) => {
        state.isLoading = false;
        state.cashFlowReport = action.payload;
        state.error = null;
      })
      .addCase(fetchCashFlowReport.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(exportCashFlowReportPdf.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(exportCashFlowReportPdf.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(exportCashFlowReportPdf.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchDREReport.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchDREReport.fulfilled, (state, action) => {
        state.isLoading = false;
        state.dreReport = action.payload;
        state.error = null;
      })
      .addCase(fetchDREReport.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(exportDREReportPdf.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(exportDREReportPdf.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(exportDREReportPdf.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearReportError } = reportSlice.actions;

export default reportSlice.reducer;
