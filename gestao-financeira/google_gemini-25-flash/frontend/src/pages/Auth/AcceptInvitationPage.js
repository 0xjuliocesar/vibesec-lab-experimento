import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { acceptInvitation, clearAuthError } from '../../features/auth/authSlice';
import {
  Container, Box, Typography, TextField, Button, CircularProgress,
} from '@mui/material';

const validationSchema = yup.object({
  first_name: yup.string().required('First name is required'),
  last_name: yup.string().required('Last name is required'),
  password: yup.string().min(8, 'Password should be of minimum 8 characters length').required('Password is required'),
  re_password: yup.string().oneOf([yup.ref('password'), null], 'Passwords must match').required('Confirm password is required'),
});

function AcceptInvitationPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoading, error } = useSelector((state) => state.auth);

  const queryParams = new URLSearchParams(location.search);
  const token = queryParams.get('token');

  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
    if (error) {
      dispatch(clearAuthError());
    }
  }, [token, navigate, error, dispatch]);

  const formik = useFormik({
    initialValues: {
      first_name: '',
      last_name: '',
      password: '',
      re_password: '',
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      if (token) {
        const resultAction = await dispatch(acceptInvitation({ token, ...values }));
        if (acceptInvitation.fulfilled.match(resultAction)) {
          navigate('/login');
        }
      }
    },
  });

  if (!token) {
    return (
      <Container component="main" maxWidth="xs">
        <Box sx={{ marginTop: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Typography variant="h6" color="error">Token de convite não encontrado.</Typography>
          <Button variant="contained" sx={{ mt: 3 }} onClick={() => navigate('/login')}>Ir para o Login</Button>
        </Box>
      </Container>
    );
  }

  return (
    <Container component="main" maxWidth="xs">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Typography component="h1" variant="h5">
          Aceitar Convite
        </Typography>
        <Box component="form" onSubmit={formik.handleSubmit} noValidate sx={{ mt: 1 }}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="first_name"
            label="Primeiro Nome"
            name="first_name"
            autoComplete="given-name"
            autoFocus
            value={formik.values.first_name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.first_name && Boolean(formik.errors.first_name)}
            helperText={formik.touched.first_name && formik.errors.first_name}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            id="last_name"
            label="Sobrenome"
            name="last_name"
            autoComplete="family-name"
            value={formik.values.last_name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.last_name && Boolean(formik.errors.last_name)}
            helperText={formik.touched.last_name && formik.errors.last_name}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label="Senha"
            type="password"
            id="password"
            autoComplete="new-password"
            value={formik.values.password}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.password && Boolean(formik.errors.password)}
            helperText={formik.touched.password && formik.errors.password}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="re_password"
            label="Confirmar Senha"
            type="password"
            id="re_password"
            autoComplete="new-password"
            value={formik.values.re_password}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.re_password && Boolean(formik.errors.re_password)}
            helperText={formik.touched.re_password && formik.errors.re_password}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
            disabled={isLoading}
          >
            {isLoading ? <CircularProgress size={24} /> : 'Aceitar Convite e Criar Conta'}
          </Button>
        </Box>
      </Box>
    </Container>
  );
}

export default AcceptInvitationPage;
