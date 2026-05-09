import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../../api/axios';
import { toast } from 'react-toastify';

const initialState = {
  company: null,
  isLoading: false,
  error: null,
};

export const createCompany = createAsyncThunk(
  'company/createCompany',
  async (name, { rejectWithValue }) => {
    try {
      const response = await axios.post('/companies/create/', { name });
      toast.success('Empresa criada com sucesso!');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.name?.[0] || error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const getCompanyDetails = createAsyncThunk(
  'company/getCompanyDetails',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/companies/me/');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const updateCompany = createAsyncThunk(
  'company/updateCompany',
  async ({ id, name }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`/companies/me/`, { name });
      toast.success('Empresa atualizada com sucesso!');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.name?.[0] || error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

const companySlice = createSlice({
  name: 'company',
  initialState,
  reducers: {
    selectCompany: (state, action) => {
      state.company = action.payload;
    },
    clearCompany: (state) => {
      state.company = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createCompany.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createCompany.fulfilled, (state, action) => {
        state.isLoading = false;
        state.company = action.payload;
        state.error = null;
      })
      .addCase(createCompany.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(getCompanyDetails.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getCompanyDetails.fulfilled, (state, action) => {
        state.isLoading = false;
        state.company = action.payload;
        state.error = null;
      })
      .addCase(getCompanyDetails.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(updateCompany.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateCompany.fulfilled, (state, action) => {
        state.isLoading = false;
        state.company = action.payload;
        state.error = null;
      })
      .addCase(updateCompany.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { selectCompany, clearCompany } = companySlice.actions;

export default companySlice.reducer;
