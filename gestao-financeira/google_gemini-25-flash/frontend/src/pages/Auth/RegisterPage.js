import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { register, clearAuthError } from '../../features/auth/authSlice';
import {
  Container, Box, Typography, TextField, Button, CircularProgress,
} from '@mui/material';

const validationSchema = yup.object({
  email: yup.string().email('Enter a valid email').required('Email is required'),
  password: yup.string().min(8, 'Password should be of minimum 8 characters length').required('Password is required'),
  re_password: yup.string().oneOf([yup.ref('password'), null], 'Passwords must match').required('Confirm password is required'),
});

function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (error) {
      dispatch(clearAuthError());
    }
  }, [error, dispatch]);

  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
      re_password: '',
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      const resultAction = await dispatch(register({ email: values.email, password: values.password }));
      if (register.fulfilled.match(resultAction)) {
        navigate('/login'); // Redirect to login after successful registration (awaiting activation)
      }
    },
  });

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
          Registrar
        </Typography>
        <Box component="form" onSubmit={formik.handleSubmit} noValidate sx={{ mt: 1 }}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label="Email Address"
            name="email"
            autoComplete="email"
            autoFocus
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.email && Boolean(formik.errors.email)}
            helperText={formik.touched.email && formik.errors.email}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label="Password"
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
            label="Confirm Password"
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
            {isLoading ? <CircularProgress size={24} /> : 'Registrar'}
          </Button>
          <Link to="/login" variant="body2">
            Já tem uma conta? Faça login
          </Link>
        </Box>
      </Box>
    </Container>
  );
}

export default RegisterPage;
