import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useFormik } from 'formik';
import * as yup from 'yup';
import {
  Box, Typography, TextField, Button, CircularProgress, Paper
} from '@mui/material';
import { getCompanyDetails, updateCompany } from '../../features/company/companySlice';

const companyValidationSchema = yup.object({
  name: yup.string().required('Nome da empresa é obrigatório'),
});

function CompanySettingsPage() {
  const dispatch = useDispatch();
  const { company, isLoading, error } = useSelector((state) => state.company);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user && user.company) {
      dispatch(getCompanyDetails());
    }
  }, [dispatch, user]);

  const formik = useFormik({
    initialValues: {
      name: company?.name || '',
    },
    validationSchema: companyValidationSchema,
    enableReinitialize: true,
    onSubmit: (values) => {
      if (company) {
        dispatch(updateCompany({ id: company.id, name: values.name }));
      }
    },
  });

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Typography color="error">Erro ao carregar configurações da empresa: {error}</Typography>;
  }

  if (!company) {
    return <Typography>Nenhuma empresa encontrada. Por favor, crie uma empresa.</Typography>;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Configurações da Empresa</Typography>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>Detalhes da Empresa</Typography>
        <form onSubmit={formik.handleSubmit}>
          <TextField
            margin="normal"
            fullWidth
            id="name"
            label="Nome da Empresa"
            name="name"
            value={formik.values.name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.name && Boolean(formik.errors.name)}
            helperText={formik.touched.name && formik.errors.name}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="normal"
            fullWidth
            id="owner_email"
            label="Proprietário (Email)"
            name="owner_email"
            value={company.owner?.email || 'N/A'}
            InputProps={{ readOnly: true }}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="normal"
            fullWidth
            id="created_at"
            label="Criada em"
            name="created_at"
            value={new Date(company.created_at).toLocaleDateString() || 'N/A'}
            InputProps={{ readOnly: true }}
            sx={{ mb: 2 }}
          />
          <Button
            type="submit"
            variant="contained"
            sx={{ mt: 2 }}
            disabled={isLoading}
          >
            {isLoading ? <CircularProgress size={24} /> : 'Salvar Alterações'}
          </Button>
        </form>
      </Paper>
    </Box>
  );
}

export default CompanySettingsPage;
