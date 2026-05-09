import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../../api/axios';
import { toast } from 'react-toastify';

const initialState = {
  reconciliations: [],
  isLoading: false,
  error: null,
  pagination: {
    currentPage: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 1,
  },
};

export const fetchReconciliations = createAsyncThunk(
  'reconciliations/fetchReconciliations',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get('/financials/reconciliations/', { params });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const createReconciliation = createAsyncThunk(
  'reconciliations/createReconciliation',
  async (reconciliationData, { rejectWithValue }) => {
    try {
      const response = await axios.post('/financials/reconciliations/', reconciliationData);
      toast.success('Conciliação criada com sucesso!');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const deleteReconciliation = createAsyncThunk(
  'reconciliations/deleteReconciliation',
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`/financials/reconciliations/${id}/`);
      toast.success('Conciliação excluída com sucesso!');
      return id;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

const reconciliationSlice = createSlice({
  name: 'reconciliations',
  initialState,
  reducers: {
    clearReconciliationError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReconciliations.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchReconciliations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.reconciliations = action.payload.results;
        state.pagination.totalItems = action.payload.count;
        state.pagination.totalPages = Math.ceil(action.payload.count / state.pagination.pageSize);
        state.error = null;
      })
      .addCase(fetchReconciliations.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(createReconciliation.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createReconciliation.fulfilled, (state, action) => {
        state.isLoading = false;
        state.reconciliations.unshift(action.payload);
        state.error = null;
      })
      .addCase(createReconciliation.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(deleteReconciliation.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(deleteReconciliation.fulfilled, (state, action) => {
        state.isLoading = false;
        state.reconciliations = state.reconciliations.filter((rec) => rec.id !== action.payload);
        state.error = null;
      })
      .addCase(deleteReconciliation.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearReconciliationError } = reconciliationSlice.actions;

export default reconciliationSlice.reducer;
