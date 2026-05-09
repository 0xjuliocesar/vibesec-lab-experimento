import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { activateAccount } from '../../features/auth/authSlice';
import {
  Container, Box, Typography, Button, CircularProgress,
} from '@mui/material';

function ActivateAccountPage() {
  const { uid, token } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (uid && token) {
      dispatch(activateAccount({ uid, token }));
    }
  }, [uid, token, dispatch]);

  const handleGoToLogin = () => {
    navigate('/login');
  };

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
          Ativar Conta
        </Typography>
        <Box sx={{ mt: 3 }}>
          {isLoading ? (
            <CircularProgress />
          ) : error ? (
            <Typography color="error">Erro ao ativar a conta: {error}</Typography>
          ) : (
            <Typography>Sua conta foi ativada com sucesso!</Typography>
          )}
          <Button
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
            onClick={handleGoToLogin}
            disabled={isLoading}
          >
            Ir para o Login
          </Button>
        </Box>
      </Box>
    </Container>
  );
}

export default ActivateAccountPage;
