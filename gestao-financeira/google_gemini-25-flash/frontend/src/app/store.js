import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import companyReducer from '../features/company/companySlice';
import financialReducer from '../features/financials/financialSlice';
import categoryReducer from '../features/financials/categorySlice';
import bankStatementReducer from '../features/financials/bankStatementSlice';
import reconciliationReducer from '../features/financials/reconciliationSlice';
import userManagementReducer from '../features/users/userManagementSlice';
import reportReducer from '../features/reports/reportSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    company: companyReducer,
    financials: financialReducer,
    categories: categoryReducer,
    bankStatements: bankStatementReducer,
    reconciliations: reconciliationReducer,
    userManagement: userManagementReducer,
    reports: reportReducer,
  },
});
