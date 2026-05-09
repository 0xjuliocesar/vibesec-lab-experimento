import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../../api/axios';
import { toast } from 'react-toastify';

const initialState = {
  token: localStorage.getItem('token'),
  isAuthenticated: false,
  isLoading: true,
  user: null,
  error: null,
};

// Register User
export const register = createAsyncThunk(
  'auth/register',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await axios.post('/auth/users/', { email, password });
      toast.success('Registro realizado com sucesso! Verifique seu e-mail para ativar a conta.');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.email?.[0] || error.response?.data?.password?.[0] || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

// Activate Account
export const activateAccount = createAsyncThunk(
  'auth/activateAccount',
  async ({ uid, token }, { rejectWithValue }) => {
    try {
      await axios.post('/auth/users/activation/', { uid, token });
      toast.success('Conta ativada com sucesso! Você já pode fazer login.');
      return;
    } catch (error) {
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

// Login User
export const login = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await axios.post('/auth/token/login/', { email, password });
      localStorage.setItem('token', response.data.auth_token);
      toast.success('Login realizado com sucesso!');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.non_field_errors?.[0] || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

// Load User
export const loadUser = createAsyncThunk(
  'auth/loadUser',
  async (_, { rejectWithValue }) => {
    if (!localStorage.getItem('token')) {
      return rejectWithValue('No token found');
    }
    try {
      const response = await axios.get('/auth/users/me/');
      return response.data;
    } catch (error) {
      localStorage.removeItem('token');
      const message = error.response?.data?.detail || error.message;
      toast.error('Sessão expirada ou inválida. Por favor, faça login novamente.');
      return rejectWithValue(message);
    }
  }
);

// Logout User
export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await axios.post('/auth/token/logout/');
      localStorage.removeItem('token');
      toast.info('Você foi desconectado.');
      return;
    } catch (error) {
      localStorage.removeItem('token'); // Ensure token is removed even if logout API fails
      const message = error.response?.data?.detail || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

// Request Password Reset
export const requestPasswordReset = createAsyncThunk(
  'auth/requestPasswordReset',
  async (email, { rejectWithValue }) => {
    try {
      await axios.post('/auth/users/reset_password/', { email });
      toast.success('Se um e-mail válido foi fornecido, você receberá um link para redefinir sua senha.');
      return;
    } catch (error) {
      const message = error.response?.data?.email?.[0] || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

// Confirm Password Reset
export const confirmPasswordReset = createAsyncThunk(
  'auth/confirmPasswordReset',
  async ({ uid, token, new_password, re_new_password }, { rejectWithValue }) => {
    try {
      await axios.post('/auth/users/reset_password_confirm/', { uid, token, new_password, re_new_password });
      toast.success('Sua senha foi redefinida com sucesso! Você já pode fazer login.');
      return;
    } catch (error) {
      const message = error.response?.data?.new_password?.[0] || error.response?.data?.token?.[0] || error.response?.data?.uid?.[0] || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

// Set New Password (for logged-in users)
export const setPassword = createAsyncThunk(
  'auth/setPassword',
  async ({ current_password, new_password, re_new_password }, { rejectWithValue }) => {
    try {
      await axios.post('/auth/users/set_password/', { current_password, new_password, re_new_password });
      toast.success('Sua senha foi alterada com sucesso!');
      return;
    } catch (error) {
      const message = error.response?.data?.current_password?.[0] || error.response?.data?.new_password?.[0] || error.response?.data?.non_field_errors?.[0] || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

// Accept Invitation
export const acceptInvitation = createAsyncThunk(
  'auth/acceptInvitation',
  async ({ token, password, first_name, last_name }, { rejectWithValue }) => {
    try {
      await axios.post('/accounts/accept-invite/', { token, password, first_name, last_name });
      toast.success('Convite aceito! Sua conta foi ativada e a senha definida.');
      return;
    } catch (error) {
      const message = error.response?.data?.detail || error.response?.data?.password?.[0] || error.message;
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(register.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(register.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(activateAccount.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(activateAccount.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(activateAccount.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(login.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.token = action.payload.auth_token;
        state.isAuthenticated = true;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.token = null;
        state.isAuthenticated = false;
        state.isLoading = false;
        state.user = null;
        state.error = action.payload;
      })
      .addCase(loadUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loadUser.fulfilled, (state, action) => {
        state.isAuthenticated = true;
        state.isLoading = false;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(loadUser.rejected, (state, action) => {
        state.token = null;
        state.isAuthenticated = false;
        state.isLoading = false;
        state.user = null;
        state.error = action.payload;
      })
      .addCase(logout.fulfilled, (state) => {
        state.token = null;
        state.isAuthenticated = false;
        state.isLoading = false;
        state.user = null;
        state.error = null;
      })
      .addCase(logout.rejected, (state) => {
        state.token = null;
        state.isAuthenticated = false;
        state.isLoading = false;
        state.user = null;
        state.error = null;
      })
      .addCase(requestPasswordReset.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(requestPasswordReset.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(requestPasswordReset.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(confirmPasswordReset.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(confirmPasswordReset.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(confirmPasswordReset.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(setPassword.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(setPassword.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(setPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(acceptInvitation.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(acceptInvitation.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(acceptInvitation.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearAuthError } = authSlice.actions;

export default authSlice.reducer;
