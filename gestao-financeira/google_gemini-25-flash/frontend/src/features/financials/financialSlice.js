import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../../api/axios';
import { toast } from 'react-toastify';

const initialState = {
  entries: [],
  entry: null,
  isLoading: false,
  error: null,
  pagination: {
    currentPage: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 1,
  },
};

export const fetchFinancialEntries = createAsyncThunk(
  'financials/fetchFinancialEntries',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get('/financials/entries/', { params });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const createFinancialEntry = createAsyncThunk(
  'financials/createFinancialEntry',
  async (entryData, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      for (const key in entryData) {
        if (entryData[key] !== null) {
          formData.append(key, entryData[key]);
        }
      }
      const response = await axios.post('/financials/entries/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      toast.success('Lançamento financeiro criado com sucesso!');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const updateFinancialEntry = createAsyncThunk(
  'financials/updateFinancialEntry',
  async ({ id, entryData }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      for (const key in entryData) {
        if (entryData[key] !== null) {
          formData.append(key, entryData[key]);
        }
      }
      // For PATCH, only send fields that are actually changed
      const response = await axios.patch(`/financials/entries/${id}/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      toast.success('Lançamento financeiro atualizado com sucesso!');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const deleteFinancialEntry = createAsyncThunk(
  'financials/deleteFinancialEntry',
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`/financials/entries/${id}/`);
      toast.success('Lançamento financeiro excluído com sucesso!');
      return id;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const approveFinancialEntry = createAsyncThunk(
  'financials/approveFinancialEntry',
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.post(`/financials/entries/${id}/approve/`);
      toast.success('Lançamento aprovado com sucesso!');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const rejectFinancialEntry = createAsyncThunk(
  'financials/rejectFinancialEntry',
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.post(`/financials/entries/${id}/reject/`);
      toast.success('Lançamento rejeitado com sucesso!');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

const financialSlice = createSlice({
  name: 'financials',
  initialState,
  reducers: {
    clearFinancialsError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFinancialEntries.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchFinancialEntries.fulfilled, (state, action) => {
        state.isLoading = false;
        state.entries = action.payload.results;
        state.pagination.totalItems = action.payload.count;
        state.pagination.totalPages = Math.ceil(action.payload.count / state.pagination.pageSize);
        state.error = null;
      })
      .addCase(fetchFinancialEntries.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(createFinancialEntry.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createFinancialEntry.fulfilled, (state, action) => {
        state.isLoading = false;
        state.entries.unshift(action.payload); // Add new entry to the beginning
        state.error = null;
      })
      .addCase(createFinancialEntry.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(updateFinancialEntry.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateFinancialEntry.fulfilled, (state, action) => {
        state.isLoading = false;
        state.entries = state.entries.map((entry) =>
          entry.id === action.payload.id ? action.payload : entry
        );
        state.error = null;
      })
      .addCase(updateFinancialEntry.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(deleteFinancialEntry.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(deleteFinancialEntry.fulfilled, (state, action) => {
        state.isLoading = false;
        state.entries = state.entries.filter((entry) => entry.id !== action.payload);
        state.error = null;
      })
      .addCase(deleteFinancialEntry.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(approveFinancialEntry.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(approveFinancialEntry.fulfilled, (state, action) => {
        state.isLoading = false;
        state.entries = state.entries.map((entry) =>
          entry.id === action.payload.id ? action.payload : entry
        );
        state.error = null;
      })
      .addCase(approveFinancialEntry.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(rejectFinancialEntry.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(rejectFinancialEntry.fulfilled, (state, action) => {
        state.isLoading = false;
        state.entries = state.entries.map((entry) =>
          entry.id === action.payload.id ? action.payload : entry
        );
        state.error = null;
      })
      .addCase(rejectFinancialEntry.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearFinancialsError } = financialSlice.actions;

export default financialSlice.reducer;
