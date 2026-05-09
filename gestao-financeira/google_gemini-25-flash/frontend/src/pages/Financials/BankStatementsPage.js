import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Button, Modal, TextField, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { format } from 'date-fns';
import { toast } from 'react-toastify';

import { fetchBankStatements, uploadBankStatement, updateBankStatement, deleteBankStatement } from '../../features/financials/bankStatementSlice';

const statementValidationSchema = yup.object({
  statement_date: yup.date().required('Data do extrato é obrigatória'),
  initial_balance: yup.number().required('Saldo inicial é obrigatório'),
  final_balance: yup.number().required('Saldo final é obrigatório'),
  attachment: yup.mixed().nullable(),
});

const BankStatementsPage = () => {
  const dispatch = useDispatch();
  const { statements, isLoading, pagination } = useSelector((state) => state.bankStatements);
  const { user } = useSelector((state) => state.auth);

  const [openModal, setOpenModal] = useState(false);
  const [currentStatement, setCurrentStatement] = useState(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [statementToDelete, setStatementToDelete] = useState(null);

  useEffect(() => {
    if (user && user.company) {
      dispatch(fetchBankStatements({ page: pagination.currentPage, page_size: pagination.pageSize }));
    }
  }, [dispatch, user, pagination.currentPage, pagination.pageSize]);

  const handleOpenModal = (statement = null) => {
    setCurrentStatement(statement);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setCurrentStatement(null);
    formik.resetForm();
  };

  const handleOpenDeleteDialog = (statement) => {
    setStatementToDelete(statement);
    setOpenDeleteDialog(true);
  };

  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setStatementToDelete(null);
  };

  const handleDeleteStatement = async () => {
    if (statementToDelete) {
      await dispatch(deleteBankStatement(statementToDelete.id));
      handleCloseDeleteDialog();
      dispatch(fetchBankStatements({ page: pagination.currentPage, page_size: pagination.pageSize }));
    }
  };

  const formik = useFormik({
    initialValues: {
      statement_date: currentStatement?.statement_date ? format(new Date(currentStatement.statement_date), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
      initial_balance: currentStatement?.initial_balance || '',
      final_balance: currentStatement?.final_balance || '',
      attachment: null,
    },
    validationSchema: statementValidationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      const dataToSubmit = { ...values };

      if (currentStatement) {
        await dispatch(updateBankStatement({ id: currentStatement.id, statementData: dataToSubmit }));
      } else {
        await dispatch(uploadBankStatement(dataToSubmit));
      }
      handleCloseModal();
      dispatch(fetchBankStatements({ page: pagination.currentPage, page_size: pagination.pageSize }));
    },
  });

  const handleFileChange = (event) => {
    formik.setFieldValue('attachment', event.currentTarget.files[0]);
  };

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'statement_date', headerName: 'Data do Extrato', width: 150, valueFormatter: (params) => format(new Date(params.value), 'dd/MM/yyyy') },
    { field: 'initial_balance', headerName: 'Saldo Inicial', width: 150, valueFormatter: (params) => `R$ ${params.value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
    { field: 'final_balance', headerName: 'Saldo Final', width: 150, valueFormatter: (params) => `R$ ${params.value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
    { field: 'uploaded_by_email', headerName: 'Enviado por', width: 200, valueGetter: (params) => params.row.uploaded_by?.email || 'N/A' },
    { field: 'uploaded_at', headerName: 'Data de Envio', width: 180, valueFormatter: (params) => format(new Date(params.value), 'dd/MM/yyyy HH:mm') },
    { field: 'attachment', headerName: 'Anexo', width: 100, renderCell: (params) => (
      params.value ? (
        <Button variant="outlined" size="small" href={params.value} target="_blank">Ver</Button>
      ) : (
        'N/A'
      )
    ) },
    {
      field: 'actions',
      headerName: 'Ações',
      width: 150,
      renderCell: (params) => (
        <Box>
          <Button onClick={() => handleOpenModal(params.row)} size="small">Editar</Button>
          <Button onClick={() => handleOpenDeleteDialog(params.row)} size="small" color="error">Excluir</Button>
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Extratos Bancários</Typography>
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button variant="contained" onClick={() => handleOpenModal()}>Enviar Extrato</Button>
      </Box>

      <div style={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={statements}
          columns={columns}
          pageSizeOptions={[10, 25, 50]}
          paginationModel={{ page: pagination.currentPage - 1, pageSize: pagination.pageSize }}
          rowCount={pagination.totalItems}
          paginationMode="server"
          onPaginationModelChange={(newModel) => {
            dispatch(fetchBankStatements({ page: newModel.page + 1, page_size: newModel.pageSize }));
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
          <Typography variant="h6" component="h2" mb={2}>
            {currentStatement ? 'Editar Extrato Bancário' : 'Enviar Novo Extrato Bancário'}
          </Typography>
          <form onSubmit={formik.handleSubmit}>
            <TextField
              fullWidth
              margin="normal"
              label="Data do Extrato"
              name="statement_date"
              type="date"
              value={formik.values.statement_date}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.statement_date && Boolean(formik.errors.statement_date)}
              helperText={formik.touched.statement_date && formik.errors.statement_date}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              fullWidth
              margin="normal"
              label="Saldo Inicial"
              name="initial_balance"
              type="number"
              value={formik.values.initial_balance}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.initial_balance && Boolean(formik.errors.initial_balance)}
              helperText={formik.touched.initial_balance && formik.errors.initial_balance}
            />
            <TextField
              fullWidth
              margin="normal"
              label="Saldo Final"
              name="final_balance"
              type="number"
              value={formik.values.final_balance}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.final_balance && Boolean(formik.errors.final_balance)}
              helperText={formik.touched.final_balance && formik.errors.final_balance}
            />
            <Box mt={2}>
              <input
                accept="application/pdf"
                style={{ display: 'none' }}
                id="attachment-upload"
                type="file"
                onChange={handleFileChange}
              />
              <label htmlFor="attachment-upload">
                <Button variant="outlined" component="span">
                  {formik.values.attachment ? 'Alterar Anexo' : 'Anexar Extrato (PDF)'}
                </Button>
              </label>
              {formik.values.attachment && (
                <Typography variant="body2" ml={2} display="inline">
                  {formik.values.attachment.name || 'Arquivo selecionado'}
                </Typography>
              )}
              {currentStatement?.attachment && !formik.values.attachment && (
                <Typography variant="body2" ml={2} display="inline">
                  Anexo atual: <a href={currentStatement.attachment} target="_blank" rel="noopener noreferrer">Ver</a>
                </Typography>
              )}
            </Box>
            <Box mt={3} display="flex" justifyContent="flex-end">
              <Button onClick={handleCloseModal} sx={{ mr: 2 }}>Cancelar</Button>
              <Button type="submit" variant="contained" disabled={isLoading}>
                {isLoading ? <CircularProgress size={24} /> : (currentStatement ? 'Salvar Alterações' : 'Enviar')}
              </Button>
            </Box>
          </form>
        </Box>
      </Modal>

      <Dialog open={openDeleteDialog} onClose={handleCloseDeleteDialog}>
        <DialogTitle>Confirmar Exclusão</DialogTitle>
        <DialogContent>
          <Typography>Tem certeza que deseja excluir o extrato de {statementToDelete?.statement_date}?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog}>Cancelar</Button>
          <Button onClick={handleDeleteStatement} color="error" variant="contained" disabled={isLoading}>Excluir</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BankStatementsPage;
