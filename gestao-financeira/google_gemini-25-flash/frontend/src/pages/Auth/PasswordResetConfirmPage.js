import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { confirmPasswordReset, clearAuthError } from '../../features/auth/authSlice';
import {
  Container, Box, Typography, TextField, Button, CircularProgress,
} from '@mui/material';

const validationSchema = yup.object({
  new_password: yup.string().min(8, 'Password should be of minimum 8 characters length').required('New password is required'),
  re_new_password: yup.string().oneOf([yup.ref('new_password'), null], 'Passwords must match').required('Confirm new password is required'),
});

function PasswordResetConfirmPage() {
  const { uid, token } = useParams();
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
      new_password: '',
      re_new_password: '',
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      const resultAction = await dispatch(confirmPasswordReset({ uid, token, ...values }));
      if (confirmPasswordReset.fulfilled.match(resultAction)) {
        navigate('/login');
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
          Definir Nova Senha
        </Typography>
        <Box component="form" onSubmit={formik.handleSubmit} noValidate sx={{ mt: 1 }}>
          <TextField
            margin="normal"
            required
            fullWidth
            name="new_password"
            label="Nova Senha"
            type="password"
            id="new_password"
            autoComplete="new-password"
            value={formik.values.new_password}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.new_password && Boolean(formik.errors.new_password)}
            helperText={formik.touched.new_password && formik.errors.new_password}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="re_new_password"
            label="Confirmar Nova Senha"
            type="password"
            id="re_new_password"
            autoComplete="new-password"
            value={formik.values.re_new_password}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.re_new_password && Boolean(formik.errors.re_new_password)}
            helperText={formik.touched.re_new_password && formik.errors.re_new_password}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
            disabled={isLoading}
          >
            {isLoading ? <CircularProgress size={24} /> : 'Redefinir Senha'}
          </Button>
        </Box>
      </Box>
    </Container>
  );
}

export default PasswordResetConfirmPage;
