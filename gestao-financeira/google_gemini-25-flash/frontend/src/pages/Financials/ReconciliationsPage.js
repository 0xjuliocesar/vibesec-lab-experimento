import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Button, Modal, TextField, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, FormControl, InputLabel, Select, MenuItem
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { format } from 'date-fns';
import { toast } from 'react-toastify';

import { fetchReconciliations, createReconciliation, deleteReconciliation } from '../../features/financials/reconciliationSlice';
import { fetchBankStatements } from '../../features/financials/bankStatementSlice';
import { fetchFinancialEntries } from '../../features/financials/financialSlice';

const reconciliationValidationSchema = yup.object({
  bank_statement: yup.number().required('Extrato bancário é obrigatório'),
  financial_entry: yup.number().required('Lançamento financeiro é obrigatório'),
  amount_reconciled: yup.number().min(0.01, 'Valor conciliado deve ser maior que zero').required('Valor conciliado é obrigatório'),
});

const ReconciliationsPage = () => {
  const dispatch = useDispatch();
  const { reconciliations, isLoading, pagination } = useSelector((state) => state.reconciliations);
  const { statements } = useSelector((state) => state.bankStatements);
  const { entries } = useSelector((state) => state.financials);
  const { user } = useSelector((state) => state.auth);

  const [openModal, setOpenModal] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [reconciliationToDelete, setReconciliationToDelete] = useState(null);

  useEffect(() => {
    if (user && user.company) {
      dispatch(fetchReconciliations({ page: pagination.currentPage, page_size: pagination.pageSize }));
      dispatch(fetchBankStatements({ page_size: 1000 })); // Fetch all for selection
      dispatch(fetchFinancialEntries({ page_size: 1000, status: 'APPROVED' })); // Fetch all approved entries for selection
    }
  }, [dispatch, user, pagination.currentPage, pagination.pageSize]);

  const handleOpenModal = () => {
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    formik.resetForm();
  };

  const handleOpenDeleteDialog = (reconciliation) => {
    setReconciliationToDelete(reconciliation);
    setOpenDeleteDialog(true);
  };

  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setReconciliationToDelete(null);
  };

  const handleDeleteReconciliation = async () => {
    if (reconciliationToDelete) {
      await dispatch(deleteReconciliation(reconciliationToDelete.id));
      handleCloseDeleteDialog();
      dispatch(fetchReconciliations({ page: pagination.currentPage, page_size: pagination.pageSize }));
    }
  };

  const formik = useFormik({
    initialValues: {
      bank_statement: '',
      financial_entry: '',
      amount_reconciled: '',
    },
    validationSchema: reconciliationValidationSchema,
    onSubmit: async (values) => {
      await dispatch(createReconciliation(values));
      handleCloseModal();
      dispatch(fetchReconciliations({ page: pagination.currentPage, page_size: pagination.pageSize }));
    },
  });

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'bank_statement_date', headerName: 'Data Extrato', width: 150, valueGetter: (params) => format(new Date(params.row.bank_statement_details?.statement_date), 'dd/MM/yyyy') },
    { field: 'financial_entry_date', headerName: 'Data Lançamento', width: 150, valueGetter: (params) => format(new Date(params.row.financial_entry_details?.entry_date), 'dd/MM/yyyy') },
    { field: 'financial_entry_description', headerName: 'Descrição Lançamento', flex: 1, valueGetter: (params) => params.row.financial_entry_details?.description || 'N/A' },
    { field: 'amount_reconciled', headerName: 'Valor Conciliado', width: 150, valueFormatter: (params) => `R$ ${params.value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
    { field: 'reconciled_by_email', headerName: 'Conciliado por', width: 200, valueGetter: (params) => params.row.reconciled_by?.email || 'N/A' },
    { field: 'reconciled_at', headerName: 'Data Conciliação', width: 180, valueFormatter: (params) => format(new Date(params.value), 'dd/MM/yyyy HH:mm') },
    {
      field: 'actions',
      headerName: 'Ações',
      width: 100,
      renderCell: (params) => (
        <Box>
          <Button onClick={() => handleOpenDeleteDialog(params.row)} size="small" color="error">Excluir</Button>
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Conciliações Bancárias</Typography>
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button variant="contained" onClick={handleOpenModal}>Criar Conciliação</Button>
      </Box>

      <div style={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={reconciliations}
          columns={columns}
          pageSizeOptions={[10, 25, 50]}
          paginationModel={{ page: pagination.currentPage - 1, pageSize: pagination.pageSize }}
          rowCount={pagination.totalItems}
          paginationMode="server"
          onPaginationModelChange={(newModel) => {
            dispatch(fetchReconciliations({ page: newModel.page + 1, page_size: newModel.pageSize }));
          }}
          loading={isLoading}
          disableRowSelectionOnClick
        />
      </div>

      <Modal open={openModal} onClose={handleCloseModal}>
        <Box sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 500,
          bgcolor: 'background.paper',
          boxShadow: 24,
          p: 4,
          maxHeight: '90vh',
          overflowY: 'auto'
        }}>
          <Typography variant="h6" component="h2" mb={2}>Criar Nova Conciliação</Typography>
          <form onSubmit={formik.handleSubmit}>
            <FormControl fullWidth margin="normal" error={formik.touched.bank_statement && Boolean(formik.errors.bank_statement)}>
              <InputLabel id="bank-statement-label">Extrato Bancário</InputLabel>
              <Select
                labelId="bank-statement-label"
                id="bank_statement"
                name="bank_statement"
                value={formik.values.bank_statement}
                label="Extrato Bancário"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                {statements.map((statement) => (
                  <MenuItem key={statement.id} value={statement.id}>
                    {format(new Date(statement.statement_date), 'dd/MM/yyyy')} - R$ {statement.final_balance.toLocaleString('pt-BR')}
                  </MenuItem>
                ))}
              </Select>
              {formik.touched.bank_statement && formik.errors.bank_statement && (
                <Typography color="error" variant="caption">{formik.errors.bank_statement}</Typography>
              )}
            </FormControl>
            <FormControl fullWidth margin="normal" error={formik.touched.financial_entry && Boolean(formik.errors.financial_entry)}>
              <InputLabel id="financial-entry-label">Lançamento Financeiro (Aprovado)</InputLabel>
              <Select
                labelId="financial-entry-label"
                id="financial_entry"
                name="financial_entry"
                value={formik.values.financial_entry}
                label="Lançamento Financeiro (Aprovado)"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                {entries.filter(entry => entry.status === 'APPROVED').map((entry) => (
                  <MenuItem key={entry.id} value={entry.id}>
                    {format(new Date(entry.entry_date), 'dd/MM/yyyy')} - {entry.entry_type === 'REVENUE' ? 'Receita' : 'Despesa'} - R$ {entry.value.toLocaleString('pt-BR')} - {entry.description}
                  </MenuItem>
                ))}
              </Select>
              {formik.touched.financial_entry && formik.errors.financial_entry && (
                <Typography color="error" variant="caption">{formik.errors.financial_entry}</Typography>
              )}
            </FormControl>
            <TextField
              fullWidth
              margin="normal"
              label="Valor Conciliado"
              name="amount_reconciled"
              type="number"
              value={formik.values.amount_reconciled}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.amount_reconciled && Boolean(formik.errors.amount_reconciled)}
              helperText={formik.touched.amount_reconciled && formik.errors.amount_reconciled}
            />
            <Box mt={3} display="flex" justifyContent="flex-end">
              <Button onClick={handleCloseModal} sx={{ mr: 2 }}>Cancelar</Button>
              <Button type="submit" variant="contained" disabled={isLoading}>
                {isLoading ? <CircularProgress size={24} /> : 'Criar Conciliação'}
              </Button>
            </Box>
          </form>
        </Box>
      </Modal>

      <Dialog open={openDeleteDialog} onClose={handleCloseDeleteDialog}>
        <DialogTitle>Confirmar Exclusão</DialogTitle>
        <DialogContent>
          <Typography>Tem certeza que deseja excluir esta conciliação?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog}>Cancelar</Button>
          <Button onClick={handleDeleteReconciliation} color="error" variant="contained" disabled={isLoading}>Excluir</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ReconciliationsPage;
