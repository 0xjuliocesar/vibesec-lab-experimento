import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import GlobalStyle from './styles/GlobalStyle';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import ProfilePage from './pages/ProfilePage';
import CreateProductPage from './pages/CreateProductPage';
import ProductDetailPage from './pages/ProductDetailPage';
import EditProductPage from './pages/EditProductPage';
import MyProductsPage from './pages/MyProductsPage';
import ChatPage from './pages/ChatPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import PrivateRoute from './components/common/PrivateRoute';
import AdminRoute from './components/common/AdminRoute';

const App: React.FC = () => {
  return (
    <Router>
      <GlobalStyle />
      <AuthProvider>
        <Header />
        <main style={{ minHeight: '80vh', padding: '20px 0' }}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />

            {/* Private Routes */}
            <Route path="/profile" element={<PrivateRoute component={ProfilePage} />} />
            <Route path="/create-product" element={<PrivateRoute component={CreateProductPage} />} />
            <Route path="/edit-product/:id" element={<PrivateRoute component={EditProductPage} />} />
            <Route path="/my-products" element={<PrivateRoute component={MyProductsPage} />} />
            <Route path="/chat" element={<PrivateRoute component={ChatPage} />} />
            <Route path="/chat/:chatId" element={<PrivateRoute component={ChatPage} />} />

            {/* Admin Routes */}
            <Route path="/admin" element={<AdminRoute component={AdminDashboardPage} />} />
          </Routes>
        </main>
        <Footer />
      </AuthProvider>
    </Router>
  );
};

export default App;
