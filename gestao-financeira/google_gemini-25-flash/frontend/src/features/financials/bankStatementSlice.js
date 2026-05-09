import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../../api/axios';
import { toast } from 'react-toastify';

const initialState = {
  statements: [],
  isLoading: false,
  error: null,
  pagination: {
    currentPage: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 1,
  },
};

export const fetchBankStatements = createAsyncThunk(
  'bankStatements/fetchBankStatements',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get('/financials/bank-statements/', { params });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const uploadBankStatement = createAsyncThunk(
  'bankStatements/uploadBankStatement',
  async (statementData, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      for (const key in statementData) {
        if (statementData[key] !== null) {
          formData.append(key, statementData[key]);
        }
      }
      const response = await axios.post('/financials/bank-statements/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      toast.success('Extrato bancário enviado com sucesso!');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const updateBankStatement = createAsyncThunk(
  'bankStatements/updateBankStatement',
  async ({ id, statementData }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      for (const key in statementData) {
        if (statementData[key] !== null) {
          formData.append(key, statementData[key]);
        }
      }
      const response = await axios.patch(`/financials/bank-statements/${id}/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      toast.success('Extrato bancário atualizado com sucesso!');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const deleteBankStatement = createAsyncThunk(
  'bankStatements/deleteBankStatement',
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`/financials/bank-statements/${id}/`);
      toast.success('Extrato bancário excluído com sucesso!');
      return id;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

const bankStatementSlice = createSlice({
  name: 'bankStatements',
  initialState,
  reducers: {
    clearBankStatementError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBankStatements.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchBankStatements.fulfilled, (state, action) => {
        state.isLoading = false;
        state.statements = action.payload.results;
        state.pagination.totalItems = action.payload.count;
        state.pagination.totalPages = Math.ceil(action.payload.count / state.pagination.pageSize);
        state.error = null;
      })
      .addCase(fetchBankStatements.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(uploadBankStatement.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(uploadBankStatement.fulfilled, (state, action) => {
        state.isLoading = false;
        state.statements.unshift(action.payload);
        state.error = null;
      })
      .addCase(uploadBankStatement.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(updateBankStatement.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateBankStatement.fulfilled, (state, action) => {
        state.isLoading = false;
        state.statements = state.statements.map((statement) =>
          statement.id === action.payload.id ? action.payload : statement
        );
        state.error = null;
      })
      .addCase(updateBankStatement.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(deleteBankStatement.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(deleteBankStatement.fulfilled, (state, action) => {
        state.isLoading = false;
        state.statements = state.statements.filter((statement) => statement.id !== action.payload);
        state.error = null;
      })
      .addCase(deleteBankStatement.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearBankStatementError } = bankStatementSlice.actions;

export default bankStatementSlice.reducer;
