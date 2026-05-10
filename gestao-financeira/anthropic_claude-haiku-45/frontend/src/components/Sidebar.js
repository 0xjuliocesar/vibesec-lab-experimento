import React from 'react';
import { Layout, Menu } from 'antd';
import {
  DashboardOutlined,
  SwapOutlined,
  FileTextOutlined,
  TeamOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = ({ user }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    {
      key: '/transactions',
      icon: <SwapOutlined />,
      label: 'Transações',
    },
    {
      key: '/reports',
      icon: <FileTextOutlined />,
      label: 'Relatórios',
    },
  ];

  if (user?.role === 'owner') {
    menuItems.push({
      key: '/users',
      icon: <TeamOutlined />,
      label: 'Usuários',
    });
  }

  menuItems.push({
    key: '/settings',
    icon: <SettingOutlined />,
    label: 'Configurações',
  });

  return (
    <Layout.Sider className="sidebar" width={200}>
      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        onClick={(e) => navigate(e.key)}
      />
    </Layout.Sider>
  );
};

export default Sidebar;