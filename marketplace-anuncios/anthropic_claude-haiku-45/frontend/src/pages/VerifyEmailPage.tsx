import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { authService } from '../services/auth.service';
import toast from 'react-hot-toast';

const VerifyEmailPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        if (!token) throw new Error('Token não fornecido');
        await authService.verifyEmail(token);
        toast.success('Email verificado com sucesso!');
        navigate('/login');
      } catch (error: any) {
        toast.error(error.response?.data?.message || 'Erro ao verificar email');
        navigate('/register');
      } finally {
        setLoading(false);
      }
    };

    verifyEmail();
  }, [token, navigate]);

  return (
    <div style={{ textAlign: 'center', padding: '40px' }}>
      {loading ? <p>Verificando email...</p> : <p>Redirecionando...</p>}
    </div>
  );
};

export default VerifyEmailPage;
