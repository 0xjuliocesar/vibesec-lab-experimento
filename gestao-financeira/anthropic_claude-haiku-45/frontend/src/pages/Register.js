import React, { useState } from 'react';
import { Form, Input, Button, Card, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import './Auth.css';

const Register = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await api.post('/users/register/', {
        username: values.username,
        email: values.email,
        first_name: values.first_name,
        last_name: values.last_name,
        password: values.password,
        password_confirm: values.password_confirm,
      });

      message.success('Cadastro realizado com sucesso! Faça login para continuar.');
      navigate('/login');
    } catch (error) {
      const errorData = error.response?.data;
      if (typeof errorData === 'object') {
        Object.keys(errorData).forEach((key) => {
          message.error(`${key}: ${errorData[key]}`);
        });
      } else {
        message.error('Erro ao realizar cadastro');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <Card className="auth-card">
        <h1 className="auth-title">💰 Criar Conta</h1>
        <Form form={form} onFinish={onFinish} layout="vertical">
          <Form.Item
            name="first_name"
            rules={[{ required: true, message: 'Por favor, insira seu nome' }]}
          >
            <Input placeholder="Nome" size="large" />
          </Form.Item>
          <Form.Item
            name="last_name"
            rules={[{ required: true, message: 'Por favor, insira seu sobrenome' }]}
          >
            <Input placeholder="Sobrenome" size="large" />
          </Form.Item>
          <Form.Item
            name="username"
            rules={[{ required: true, message: 'Por favor, insira um nome de usuário' }]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="Nome de usuário"
              size="large"
            />
          </Form.Item>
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
          <Form.Item
            name="password"
            rules={[{ required: true, message: 'Por favor, insira uma senha' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Senha"
              size="large"
            />
          </Form.Item>
          <Form.Item
            name="password_confirm"
            rules={[{ required: true, message: 'Por favor, confirme sua senha' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Confirmar senha"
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
              Cadastrar
            </Button>
          </Form.Item>
          <div className="auth-footer">
            <p>
              Já tem conta? <Link to="/login">Faça login aqui</Link>
            </p>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default Register;