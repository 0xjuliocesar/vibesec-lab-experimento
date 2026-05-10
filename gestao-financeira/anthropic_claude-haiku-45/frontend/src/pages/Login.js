import React, { useState } from 'react';
import { Form, Input, Button, Card, message, Spin, Tabs } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import './Auth.css';

const Login = ({ setIsAuthenticated, setUser }) => {
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [resetForm] = Form.useForm();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const response = await api.post('/token/', {
        username: values.username,
        password: values.password,
      });

      localStorage.setItem('access_token', response.data.access);
      localStorage.setItem('refresh_token', response.data.refresh);

      const userResponse = await api.get('/users/me/');
      setUser(userResponse.data);
      setIsAuthenticated(true);

      message.success('Login realizado com sucesso!');
      navigate('/');
    } catch (error) {
      message.error(error.response?.data?.detail || 'Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  };

  const onResetFinish = async (values) => {
    setResetLoading(true);
    try {
      await api.post('/users/request_password_reset/', {
        email: values.email,
      });
      message.success('E-mail de redefinição enviado com sucesso!');
      resetForm.resetFields();
    } catch (error) {
      message.error(error.response?.data?.email?.[0] || 'Erro ao enviar e-mail');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <Card className="auth-card">
        <h1 className="auth-title">💰 Sistema Financeiro</h1>
        <Tabs
          items={[
            {
              key: '1',
              label: 'Login',
              children: (
                <Form form={form} onFinish={onFinish} layout="vertical">
                  <Form.Item
                    name="username"
                    rules={[{ required: true, message: 'Por favor, insira seu usuário' }]}
                  >
                    <Input
                      prefix={<UserOutlined />}
                      placeholder="Usuário"
                      size="large"
                    />
                  </Form.Item>
                  <Form.Item
                    name="password"
                    rules={[{ required: true, message: 'Por favor, insira sua senha' }]}
                  >
                    <Input.Password
                      prefix={<LockOutlined />}
                      placeholder="Senha"
                      size="large"
                    />
                  </Form.Item>
                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      block
                      size="large"
                      loading={loading}
                    >
                      Entrar
                    </Button>
                  </Form.Item>
                  <div className="auth-footer">
                    <p>
                      Não tem conta? <Link to="/register">Cadastre-se aqui</Link>
                    </p>
                  </div>
                </Form>
              ),
            },
            {
              key: '2',
              label: 'Recuperar Senha',
              children: (
                <Form form={resetForm} onFinish={onResetFinish} layout="vertical">
                  <Form.Item
                    name="email"
                    rules={[
                      { required: true, message: 'Por favor, insira seu e-mail' },
                      { type: 'email', message: 'E-mail inválido' },
                    ]}
                  >
                    <Input
                      prefix={<MailOutlined />}
                      placeholder="E-mail"
                      size="large"
                    />
                  </Form.Item>
                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      block
                      size="large"
                      loading={resetLoading}
                    >
                      Enviar E-mail de Recuperação
                    </Button>
                  </Form.Item>
                </Form>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default Login;