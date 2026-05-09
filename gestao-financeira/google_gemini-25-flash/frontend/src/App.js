import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import PrivateRoute from './components/PrivateRoute';
import PublicRoute from './components/PublicRoute';
import Layout from './components/Layout';

import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import ActivateAccountPage from './pages/Auth/ActivateAccountPage';
import PasswordResetPage from './pages/Auth/PasswordResetPage';
import PasswordResetConfirmPage from './pages/Auth/PasswordResetConfirmPage';
import AcceptInvitationPage from './pages/Auth/AcceptInvitationPage';

import DashboardPage from './pages/DashboardPage';
import FinancialEntriesPage from './pages/Financials/FinancialEntriesPage';
import CategoriesPage from './pages/Financials/CategoriesPage';
import BankStatementsPage from './pages/Financials/BankStatementsPage';
import ReconciliationsPage from './pages/Financials/ReconciliationsPage';
import UsersPage from './pages/Users/UsersPage';
import ProfilePage from './pages/Users/ProfilePage';
import CompanySettingsPage from './pages/Company/CompanySettingsPage';
import CreateCompanyPage from './pages/Company/CreateCompanyPage';
import CashFlowReportPage from './pages/Reports/CashFlowReportPage';
import DREReportPage from './pages/Reports/DREReportPage';

import { loadUser } from './features/auth/authSlice';
import { selectCompany } from './features/company/companySlice';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { company } = useSelector((state) => state.company);

  useEffect(() => {
    if (localStorage.getItem('token')) {
      dispatch(loadUser());
    }
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && user && user.company) {
      dispatch(selectCompany(user.company));
    }
  }, [isAuthenticated, user, dispatch]);

  const hasCompany = user && user.company;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ToastContainer position="top-right" autoClose={5000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover />
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/activate/:uid/:token" element={<ActivateAccountPage />} />
            <Route path="/password-reset" element={<PasswordResetPage />} />
            <Route path="/password-reset/:uid/:token" element={<PasswordResetConfirmPage />} />
            <Route path="/accept-invitation" element={<AcceptInvitationPage />} />
          </Route>

          {/* Private Routes */}
          <Route element={<PrivateRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={hasCompany ? <DashboardPage /> : <CreateCompanyPage />} />
              <Route path="/dashboard" element={hasCompany ? <DashboardPage /> : <CreateCompanyPage />} />
              <Route path="/create-company" element={<CreateCompanyPage />} />

              {hasCompany && (
                <>
                  <Route path="/financials/entries" element={<FinancialEntriesPage />} />
                  <Route path="/financials/categories" element={<CategoriesPage />} />
                  <Route path="/financials/bank-statements" element={<BankStatementsPage />} />
                  <Route path="/financials/reconciliations" element={<ReconciliationsPage />} />
                  <Route path="/users" element={<UsersPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/company-settings" element={<CompanySettingsPage />} />
                  <Route path="/reports/cash-flow" element={<CashFlowReportPage />} />
                  <Route path="/reports/dre" element={<DREReportPage />} />
                </>
              )}
            </Route>
          </Route>
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
