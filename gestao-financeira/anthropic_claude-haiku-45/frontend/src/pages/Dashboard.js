import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Spin, message, Button } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined, DollarOutlined } from '@ant-design/icons';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api from '../services/api';
import './Dashboard.css';

const Dashboard = ({ user }) => {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      const response = await api.get('/reports/summary/');
      setSummary(response.data);
      
      // Gerar dados para gráfico
      const data = [
        { name: 'Receitas', value: response.data.current_month_income },
        { name: 'Despesas', value: response.data.current_month_expenses },
      ];
      setChartData(data);
    } catch (error) {
      message.error('Erro ao carregar resumo');
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#52c41a', '#f5222d'];

  if (loading) {
    return <Spin />
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      
      <Row gutter={[24, 24]}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card income">
            <Statistic
              title="Receitas (Mês)"
              value={summary?.current_month_income || 0}
              prefix="R$ "
              valueStyle={{ color: '#52c41a' }}
              suffix={<ArrowUpOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card expense">
            <Statistic
              title="Despesas (Mês)"
              value={summary?.current_month_expenses || 0}
              prefix="R$ "
              valueStyle={{ color: '#f5222d' }}
              suffix={<ArrowDownOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card balance">
            <Statistic
              title="Saldo (Mês)"
              value={summary?.current_month_balance || 0}
              prefix="R$ "
              valueStyle={{ color: '#1f4788' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card">
            <Statistic
              title="Transações Pendentes"
              value={summary?.pending_transactions || 0}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="Receitas vs Despesas">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: R$ ${value.toFixed(2)}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `R$ ${value.toFixed(2)}`} />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Ações Rápidas">
            <div className="quick-actions">
              <Button type="primary" size="large" block style={{ marginBottom: 12 }}>
                Nova Transação
              </Button>
              <Button size="large" block style={{ marginBottom: 12 }}>
                Gerar Relatório
              </Button>
              {user?.role === 'owner' && (
                <Button size="large" block>
                  Convidar Usuário
                </Button>
              )}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;