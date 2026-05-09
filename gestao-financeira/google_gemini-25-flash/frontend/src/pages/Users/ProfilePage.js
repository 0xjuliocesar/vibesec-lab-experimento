import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useFormik } from 'formik';
import * as yup from 'yup';
import {
  Box, Typography, TextField, Button, CircularProgress, Paper
} from '@mui/material';
import { setPassword } from '../../features/auth/authSlice';
import { updateProfile } from '../../features/users/userManagementSlice';

const profileValidationSchema = yup.object({
  first_name: yup.string().required('Primeiro nome é obrigatório'),
  last_name: yup.string().required('Sobrenome é obrigatório'),
});

const passwordValidationSchema = yup.object({
  current_password: yup.string().required('Senha atual é obrigatória'),
  new_password: yup.string().min(8, 'Nova senha deve ter no mínimo 8 caracteres').required('Nova senha é obrigatória'),
  re_new_password: yup.string().oneOf([yup.ref('new_password'), null], 'As senhas devem ser iguais').required('Confirmação da nova senha é obrigatória'),
});

function ProfilePage() {
  const dispatch = useDispatch();
  const { user, isLoading } = useSelector((state) => state.auth);

  const profileFormik = useFormik({
    initialValues: {
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
    },
    validationSchema: profileValidationSchema,
    enableReinitialize: true,
    onSubmit: (values) => {
      dispatch(updateProfile(values));
    },
  });

  const passwordFormik = useFormik({
    initialValues: {
      current_password: '',
      new_password: '',
      re_new_password: '',
    },
    validationSchema: passwordValidationSchema,
    onSubmit: (values, { resetForm }) => {
      dispatch(setPassword(values));
      resetForm();
    },
  });

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Meu Perfil</Typography>

      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>Informações Pessoais</Typography>
        <form onSubmit={profileFormik.handleSubmit}>
          <TextField
            margin="normal"
            fullWidth
            id="email"
            label="Email (Não Editável)"
            name="email"
            value={user?.email || ''}
            InputProps={{ readOnly: true }}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="normal"
            fullWidth
            id="first_name"
            label="Primeiro Nome"
            name="first_name"
            value={profileFormik.values.first_name}
            onChange={profileFormik.handleChange}
            onBlur={profileFormik.handleBlur}
            error={profileFormik.touched.first_name && Boolean(profileFormik.errors.first_name)}
            helperText={profileFormik.touched.first_name && profileFormik.errors.first_name}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="normal"
            fullWidth
            id="last_name"
            label="Sobrenome"
            name="last_name"
            value={profileFormik.values.last_name}
            onChange={profileFormik.handleChange}
            onBlur={profileFormik.handleBlur}
            error={profileFormik.touched.last_name && Boolean(profileFormik.errors.last_name)}
            helperText={profileFormik.touched.last_name && profileFormik.errors.last_name}
            sx={{ mb: 2 }}
          />
          <Button
            type="submit"
            variant="contained"
            sx={{ mt: 2 }}
            disabled={isLoading}
          >
            {isLoading ? <CircularProgress size={24} /> : 'Atualizar Perfil'}
          </Button>
        </form>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>Alterar Senha</Typography>
        <form onSubmit={passwordFormik.handleSubmit}>
          <TextField
            margin="normal"
            fullWidth
            name="current_password"
            label="Senha Atual"
            type="password"
            id="current_password"
            value={passwordFormik.values.current_password}
            onChange={passwordFormik.handleChange}
            onBlur={passwordFormik.handleBlur}
            error={passwordFormik.touched.current_password && Boolean(passwordFormik.errors.current_password)}
            helperText={passwordFormik.touched.current_password && passwordFormik.errors.current_password}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="normal"
            fullWidth
            name="new_password"
            label="Nova Senha"
            type="password"
            id="new_password"
            value={passwordFormik.values.new_password}
            onChange={passwordFormik.handleChange}
            onBlur={passwordFormik.handleBlur}
            error={passwordFormik.touched.new_password && Boolean(passwordFormik.errors.new_password)}
            helperText={passwordFormik.touched.new_password && passwordFormik.errors.new_password}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="normal"
            fullWidth
            name="re_new_password"
            label="Confirmar Nova Senha"
            type="password"
            id="re_new_password"
            value={passwordFormik.values.re_new_password}
            onChange={passwordFormik.handleChange}
            onBlur={passwordFormik.handleBlur}
            error={passwordFormik.touched.re_new_password && Boolean(passwordFormik.errors.re_new_password)}
            helperText={passwordFormik.touched.re_new_password && passwordFormik.errors.re_new_password}
            sx={{ mb: 2 }}
          />
          <Button
            type="submit"
            variant="contained"
            color="secondary"
            sx={{ mt: 2 }}
            disabled={isLoading}
          >
            {isLoading ? <CircularProgress size={24} /> : 'Alterar Senha'}
          </Button>
        </form>
      </Paper>
    </Box>
  );
}

export default ProfilePage;
