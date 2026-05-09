import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../../api/axios';
import { toast } from 'react-toastify';

const initialState = {
  users: [],
  isLoading: false,
  error: null,
};

export const fetchCompanyUsers = createAsyncThunk(
  'userManagement/fetchCompanyUsers',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/accounts/list/');
      return response.data.results; // Assuming pagination is used, get results array
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const inviteUser = createAsyncThunk(
  'userManagement/inviteUser',
  async ({ email, role }, { rejectWithValue }) => {
    try {
      const response = await axios.post('/accounts/invite/', { email, role });
      toast.success('Convite enviado com sucesso!');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.email?.[0] || error.response?.data?.role?.[0] || error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const updateUserRole = createAsyncThunk(
  'userManagement/updateUserRole',
  async ({ id, role }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`/accounts/${id}/`, { role });
      toast.success('Função do usuário atualizada com sucesso!');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.role?.[0] || error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const deleteUser = createAsyncThunk(
  'userManagement/deleteUser',
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`/accounts/${id}/`);
      toast.success('Usuário excluído com sucesso!');
      return id;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const updateProfile = createAsyncThunk(
  'userManagement/updateProfile',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axios.patch('/accounts/me/', userData);
      toast.success('Perfil atualizado com sucesso!');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

const userManagementSlice = createSlice({
  name: 'userManagement',
  initialState,
  reducers: {
    clearUserManagementError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCompanyUsers.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchCompanyUsers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.users = action.payload;
        state.error = null;
      })
      .addCase(fetchCompanyUsers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(inviteUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(inviteUser.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(inviteUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(updateUserRole.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateUserRole.fulfilled, (state, action) => {
        state.isLoading = false;
        state.users = state.users.map((user) =>
          user.id === action.payload.id ? action.payload : user
        );
        state.error = null;
      })
      .addCase(updateUserRole.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(deleteUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.users = state.users.filter((user) => user.id !== action.payload);
        state.error = null;
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(updateProfile.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        // Assuming the user object in authSlice also needs to be updated
        // This would typically be handled by a separate action in authSlice or by re-fetching user
        state.error = null;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearUserManagementError } = userManagementSlice.actions;

export default userManagementSlice.reducer;
