import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import * as yup from 'yup';
import {
  Container, Box, Typography, TextField, Button, CircularProgress,
} from '@mui/material';
import { createCompany } from '../../features/company/companySlice';
import { loadUser } from '../../features/auth/authSlice';

const validationSchema = yup.object({
  name: yup.string().required('Nome da empresa é obrigatório'),
});

function CreateCompanyPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { company, isLoading, error } = useSelector((state) => state.company);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user && user.company) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const formik = useFormik({
    initialValues: {
      name: '',
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      const resultAction = await dispatch(createCompany(values.name));
      if (createCompany.fulfilled.match(resultAction)) {
        // After creating company, reload user to update company association
        await dispatch(loadUser());
        navigate('/dashboard');
      }
    },
  });

  return (
    <Container component="main" maxWidth="sm">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Typography component="h1" variant="h5">
          Criar Sua Empresa
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 2, mb: 3, textAlign: 'center' }}>
          Parece que você ainda não tem uma empresa associada. Por favor, crie uma para começar a usar a plataforma.
        </Typography>
        <Box component="form" onSubmit={formik.handleSubmit} noValidate sx={{ mt: 1, width: '100%' }}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="name"
            label="Nome da Empresa"
            name="name"
            autoFocus
            value={formik.values.name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.name && Boolean(formik.errors.name)}
            helperText={formik.touched.name && formik.errors.name}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
            disabled={isLoading}
          >
            {isLoading ? <CircularProgress size={24} /> : 'Criar Empresa'}
          </Button>
        </Box>
      </Box>
    </Container>
  );
}

export default CreateCompanyPage;
