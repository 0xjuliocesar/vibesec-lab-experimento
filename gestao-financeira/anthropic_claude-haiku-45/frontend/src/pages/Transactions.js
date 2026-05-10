import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, DatePicker, Upload, message, Spin, Space, Tag, Popconfirm } from 'antd';
import { PlusOutlined, DeleteOutlined, CheckOutlined, CloseOutlined, HistoryOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../services/api';
import './Transactions.css';

const Transactions = ({ user }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [categories, setCategories] = useState([]);
  const [form] = Form.useForm();
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    fetchTransactions();
    fetchCategories();
  }, []);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const response = await api.get('/transactions/');
      setTransactions(response.data.results || response.data);
    } catch (error) {
      message.error('Erro ao carregar transações');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get('/transactions/categories/');
      setCategories(response.data.results || response.data);
    } catch (error) {
      message.error('Erro ao carregar categorias');
    }
  };

  const onFinish = async (values) => {
    try {
      const formData = new FormData();
      formData.append('category', values.category);
      formData.append('amount', values.amount);
      formData.append('description', values.description);
      formData.append('transaction_date', values.transaction_date.format('YYYY-MM-DD'));
      formData.append('transaction_type', values.transaction_type);

      if (values.attachment) {
        formData.append('file', values.attachment[0].originFileObj);
      }

      await api.post('/transactions/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      message.success('Transação criada com sucesso!');
      setModalVisible(false);
      form.resetFields();
      fetchTransactions();
    } catch (error) {
      message.error('Erro ao criar transação');
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.post('/transactions/approve/', { transaction_id: id });
      message.success('Transação aprovada!');
      fetchTransactions();
    } catch (error) {
      message.error('Erro ao aprovar transação');
    }
  };

  const handleReject = async (id) => {
    Modal.confirm({
      title: 'Rejeitar Transação',
      content: 'Digite o motivo da rejeição:',
      okText: 'Rejeitar',
      cancelText: 'Cancelar',
      onOk() {
        return new Promise(async (resolve, reject) => {
          const reason = prompt('Motivo da rejeição:');
          if (reason) {
            try {
              await api.post('/transactions/reject/', {
                transaction_id: id,
                reason: reason,
              });
              message.success('Transação rejeitada!');
              fetchTransactions();
              resolve();
            } catch (error) {
              message.error('Erro ao rejeitar transação');
              reject();
            }
          } else {
            reject();
          }
        });
      },
    });
  };

  const handleViewHistory = async (transaction) => {
    try {
      const response = await api.get(`/transactions/${transaction.id}/history/`);
      setHistory(response.data);
      setSelectedTransaction(transaction);
      setHistoryVisible(true);
    } catch (error) {
      message.error('Erro ao carregar histórico');
    }
  };

  const columns = [
    {
      title: 'Data',
      dataIndex: 'transaction_date',
      key: 'transaction_date',
      render: (date) => dayjs(date).format('DD/MM/YYYY'),
    },
    {
      title: 'Descrição',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: 'Categoria',
      dataIndex: 'category_name',
      key: 'category_name',
    },
    {
      title: 'Tipo',
      dataIndex: 'transaction_type',
      key: 'transaction_type',
      render: (type) => (
        <Tag color={type === 'income' ? 'green' : 'red'}>
          {type === 'income' ? 'Receita' : 'Despesa'}
        </Tag>
      ),
    },
    {
      title: 'Valor',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount) => `R$ ${parseFloat(amount).toFixed(2)}`,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const colors = { pending: 'orange', approved: 'green', rejected: 'red' };
        const labels = { pending: 'Pendente', approved: 'Aprovado', rejected: 'Rejeitado' };
        return <Tag color={colors[status]}>{labels[status]}</Tag>;
      },
    },
    {
      title: 'Ações',
      key: 'actions',
      render: (_, record) => (
        <Space>
          {user?.role === 'accountant' && record.status === 'pending' && (
            <>
              <Button
                type="primary"
                size="small"
                icon={<CheckOutlined />}
                onClick={() => handleApprove(record.id)}
              >
                Aprovar
              </Button>
              <Button
                danger
                size="small"
                icon={<CloseOutlined />}
                onClick={() => handleReject(record.id)}
              >
                Rejeitar
              </Button>
            </>
          )}
          <Button
            size="small"
            icon={<HistoryOutlined />}
            onClick={() => handleViewHistory(record)}
          >
            Histórico
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="transactions">
      <div className="transactions-header">
        <h1>Transações</h1>
        {(user?.role === 'owner' || user?.role === 'operator') && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setModalVisible(true)}
          >
            Nova Transação
          </Button>
        )}
      </div>

      <Table
        columns={columns}
        dataSource={transactions}
        loading={loading}
        rowKey="id"
        pagination={{ pageSize: 20 }}
      />

      <Modal
        title="Nova Transação"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form form={form} onFinish={onFinish} layout="vertical">
          <Form.Item
            name="transaction_type"
            label="Tipo"
            rules={[{ required: true }]}
          >
            <Select
              options={[
                { label: 'Receita', value: 'income' },
                { label: 'Despesa', value: 'expense' },
              ]}
            />
          </Form.Item>
          <Form.Item
            name="category"
            label="Categoria"
            rules={[{ required: true }]}
          >
            <Select
              options={categories.map((cat) => ({
                label: cat.name,
                value: cat.id,
              }))}
            />
          </Form.Item>
          <Form.Item
            name="amount"
            label="Valor"
            rules={[{ required: true }]}
          >
            <Input type="number" step="0.01" prefix="R$ " />
          </Form.Item>
          <Form.Item
            name="description"
            label="Descrição"
            rules={[{ required: true }]}
          >
            <Input.TextArea rows={4} />
          </Form.Item>
          <Form.Item
            name="transaction_date"
            label="Data"
            rules={[{ required: true }]}
          >
            <DatePicker format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="attachment" label="Anexo (PDF ou Imagem)">
            <Upload maxCount={1}>
              <Button>Selecionar Arquivo</Button>
            </Upload>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              Criar Transação
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Histórico de Alterações"
        open={historyVisible}
        onCancel={() => setHistoryVisible(false)}
        footer={null}
      >
        <Table
          columns={[
            {
              title: 'Tipo',
              dataIndex: 'change_type',
              key: 'change_type',
            },
            {
              title: 'Alterado por',
              dataIndex: ['changed_by', 'first_name'],
              key: 'changed_by',
            },
            {
              title: 'Data',
              dataIndex: 'changed_at',
              key: 'changed_at',
              render: (date) => dayjs(date).format('DD/MM/YYYY HH:mm'),
            },
          ]}
          dataSource={history}
          pagination={false}
          rowKey="id"
        />
      </Modal>
    </div>
  );
};

export default Transactions;