import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout, Spin } from 'antd';
import api from './services/api';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Reports from './pages/Reports';
import Users from './pages/Users';
import Settings from './pages/Settings';
import AcceptInvitation from './pages/AcceptInvitation';
import ResetPassword from './pages/ResetPassword';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      checkAuth();
    } else {
      setLoading(false);
    }
  }, []);

  const checkAuth = async () => {
    try {
      const response = await api.get('/users/me/');
      setUser(response.data);
      setIsAuthenticated(true);
    } catch (error) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setIsAuthenticated(false);
    setUser(null);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login setIsAuthenticated={setIsAuthenticated} setUser={setUser} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/accept-invitation/:token" element={<AcceptInvitation />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        
        {isAuthenticated ? (
          <Route
            path="/*"
            element={
              <Layout className="app-layout">
                <Navbar user={user} onLogout={handleLogout} />
                <Layout className="main-layout">
                  <Sidebar user={user} />
                  <Layout.Content className="content">
                    <Routes>
                      <Route path="/" element={<Dashboard user={user} />} />
                      <Route path="/transactions" element={<Transactions user={user} />} />
                      <Route path="/reports" element={<Reports user={user} />} />
                      {user?.role === 'owner' && <Route path="/users" element={<Users user={user} />} />}
                      <Route path="/settings" element={<Settings user={user} setUser={setUser} />} />
                      <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                  </Layout.Content>
                </Layout>
              </Layout>
            }
          />
        ) : (
          <Route path="*" element={<Navigate to="/login" />} />
        )}
      </Routes>
    </Router>
  );
}

export default App;