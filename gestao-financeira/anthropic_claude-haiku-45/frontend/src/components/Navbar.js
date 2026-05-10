import React from 'react';
import { Layout, Menu, Dropdown, Avatar, Button } from 'antd';
import { UserOutlined, LogoutOutlined, SettingOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import './Navbar.css';

const Navbar = ({ user, onLogout }) => {
  const navigate = useNavigate();

  const menu = (
    <Menu>
      <Menu.Item key="profile" icon={<UserOutlined />}>
        <span onClick={() => navigate('/settings')}>Perfil</span>
      </Menu.Item>
      <Menu.Item key="settings" icon={<SettingOutlined />}>
        <span onClick={() => navigate('/settings')}>Configurações</span>
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item key="logout" icon={<LogoutOutlined />}>
        <span onClick={onLogout}>Sair</span>
      </Menu.Item>
    </Menu>
  );

  return (
    <Layout.Header className="navbar">
      <div className="navbar-content">
        <div className="navbar-logo">
          <h1>💰 Sistema Financeiro</h1>
        </div>
        <div className="navbar-user">
          <Dropdown menu={{ items: menu.props.children }} trigger={['click']}>
            <div className="user-info">
              <Avatar size={40} icon={<UserOutlined />} />
              <span className="user-name">{user?.first_name || user?.username}</span>
            </div>
          </Dropdown>
        </div>
      </div>
    </Layout.Header>
  );
};

export default Navbar;