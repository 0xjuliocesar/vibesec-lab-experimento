import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Button, Modal, TextField, MenuItem, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, IconButton, Tooltip,
  FormControl, InputLabel, Select, Grid, Paper
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { format } from 'date-fns';
import { toast } from 'react-toastify';

import { fetchFinancialEntries, createFinancialEntry, updateFinancialEntry, deleteFinancialEntry, approveFinancialEntry, rejectFinancialEntry } from '../../features/financials/financialSlice';
import { fetchCategories } from '../../features/financials/categorySlice';
import { Visibility, Edit, Delete, CheckCircle, Cancel, History } from '@mui/icons-material';

const entryValidationSchema = yup.object({
  entry_type: yup.string().required('Tipo de lançamento é obrigatório'),
  value: yup.number().min(0.01, 'Valor deve ser maior que zero').required('Valor é obrigatório'),
  category: yup.number().nullable().required('Categoria é obrigatória'),
  description: yup.string().nullable(),
  entry_date: yup.date().required('Data é obrigatória'),
  attachment: yup.mixed().nullable(),
});

const FinancialEntriesPage = () => {
  const dispatch = useDispatch();
  const { entries, isLoading, pagination } = useSelector((state) => state.financials);
  const { categories } = useSelector((state) => state.categories);
  const { user } = useSelector((state) => state.auth);

  const [openModal, setOpenModal] = useState(false);
  const [currentEntry, setCurrentEntry] = useState(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [entryToDelete, setEntryToDelete] = useState(null);
  const [openHistoryModal, setOpenHistoryModal] = useState(false);
  const [historyData, setHistoryData] = useState([]);

  const [filters, setFilters] = useState({
    entry_type: '',
    status: '',
    category: '',
    start_date: '',
    end_date: '',
    min_value: '',
    max_value: '',
  });

  const isOwner = user?.role === 'OWNER';
  const isAccountant = user?.role === 'ACCOUNTANT';
  const isOperator = user?.role === 'OPERATOR';

  useEffect(() => {
    if (user && user.company) {
      dispatch(fetchCategories());
      dispatch(fetchFinancialEntries({ page: pagination.currentPage, page_size: pagination.pageSize, ...filters }));
    }
  }, [dispatch, user, pagination.currentPage, pagination.pageSize, filters]);

  const handleOpenModal = (entry = null) => {
    setCurrentEntry(entry);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setCurrentEntry(null);
    formik.resetForm();
  };

  const handleOpenDeleteDialog = (entry) => {
    setEntryToDelete(entry);
    setOpenDeleteDialog(true);
  };

  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setEntryToDelete(null);
  };

  const handleDeleteEntry = async () => {
    if (entryToDelete) {
      await dispatch(deleteFinancialEntry(entryToDelete.id));
      handleCloseDeleteDialog();
      dispatch(fetchFinancialEntries({ page: pagination.currentPage, page_size: pagination.pageSize, ...filters }));
    }
  };

  const handleApproveEntry = async (id) => {
    await dispatch(approveFinancialEntry(id));
    dispatch(fetchFinancialEntries({ page: pagination.currentPage, page_size: pagination.pageSize, ...filters }));
  };

  const handleRejectEntry = async (id) => {
    await dispatch(rejectFinancialEntry(id));
    dispatch(fetchFinancialEntries({ page: pagination.currentPage, page_size: pagination.pageSize, ...filters }));
  };

  const handleOpenHistoryModal = (entry) => {
    setHistoryData(entry.history || []);
    setOpenHistoryModal(true);
  };

  const handleCloseHistoryModal = () => {
    setOpenHistoryModal(false);
    setHistoryData([]);
  };

  const formik = useFormik({
    initialValues: {
      entry_type: currentEntry?.entry_type || '',
      value: currentEntry?.value || '',
      category: currentEntry?.category || '',
      description: currentEntry?.description || '',
      entry_date: currentEntry?.entry_date ? format(new Date(currentEntry.entry_date), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
      attachment: null,
    },
    validationSchema: entryValidationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      const dataToSubmit = { ...values };
      if (typeof dataToSubmit.category === 'object' && dataToSubmit.category !== null) {
        dataToSubmit.category = dataToSubmit.category.id;
      }

      if (currentEntry) {
        await dispatch(updateFinancialEntry({ id: currentEntry.id, entryData: dataToSubmit }));
      } else {
        await dispatch(createFinancialEntry(dataToSubmit));
      }
      handleCloseModal();
      dispatch(fetchFinancialEntries({ page: pagination.currentPage, page_size: pagination.pageSize, ...filters }));
    },
  });

  const handleFileChange = (event) => {
    formik.setFieldValue('attachment', event.currentTarget.files[0]);
  };

  const handleFilterChange = (event) => {
    setFilters({ ...filters, [event.target.name]: event.target.value });
  };

  const handleApplyFilters = () => {
    dispatch(fetchFinancialEntries({ page: 1, page_size: pagination.pageSize, ...filters }));
  };

  const handleClearFilters = () => {
    setFilters({
      entry_type: '',
      status: '',
      category: '',
      start_date: '',
      end_date: '',
      min_value: '',
      max_value: '',
    });
    dispatch(fetchFinancialEntries({ page: 1, page_size: pagination.pageSize }));
  };

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'entry_date', headerName: 'Data', width: 130, valueFormatter: (params) => format(new Date(params.value), 'dd/MM/yyyy') },
    { field: 'entry_type', headerName: 'Tipo', width: 100, renderCell: (params) => (params.value === 'REVENUE' ? 'Receita' : 'Despesa') },
    { field: 'value', headerName: 'Valor', width: 130, valueFormatter: (params) => `R$ ${params.value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
    { field: 'category_name', headerName: 'Categoria', width: 150 },
    { field: 'description', headerName: 'Descrição', flex: 1 },
    { field: 'status', headerName: 'Status', width: 120 },
    { field: 'created_by_email', headerName: 'Criado por', width: 180, valueGetter: (params) => params.row.created_by?.email || 'N/A' },
    { field: 'approved_by_email', headerName: 'Aprovado por', width: 180, valueGetter: (params) => params.row.approved_by?.email || 'N/A' },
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
      width: 200,
      renderCell: (params) => (
        <Box>
          <Tooltip title="Ver Histórico">
            <IconButton onClick={() => handleOpenHistoryModal(params.row)} color="info">
              <History />
            </IconButton>
          </Tooltip>
          {(isOperator || isOwner) && params.row.status === 'PENDING' && (
            <Tooltip title="Editar">
              <IconButton onClick={() => handleOpenModal(params.row)} color="primary">
                <Edit />
              </IconButton>
            </Tooltip>
          )}
          {(isOperator || isOwner) && params.row.status === 'PENDING' && (
            <Tooltip title="Excluir">
              <IconButton onClick={() => handleOpenDeleteDialog(params.row)} color="error">
                <Delete />
              </IconButton>
            </Tooltip>
          )}
          {(isAccountant || isOwner) && params.row.status === 'PENDING' && (
            <Tooltip title="Aprovar">
              <IconButton onClick={() => handleApproveEntry(params.row.id)} color="success">
                <CheckCircle />
              </IconButton>
            </Tooltip>
          )}
          {(isAccountant || isOwner) && params.row.status === 'PENDING' && (
            <Tooltip title="Rejeitar">
              <IconButton onClick={() => handleRejectEntry(params.row.id)} color="warning">
                <Cancel />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Lançamentos Financeiros</Typography>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>Filtros</Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Tipo</InputLabel>
              <Select
                name="entry_type"
                value={filters.entry_type}
                label="Tipo"
                onChange={handleFilterChange}
              >
                <MenuItem value=""><em>Todos</em></MenuItem>
                <MenuItem value="REVENUE">Receita</MenuItem>
                <MenuItem value="EXPENSE">Despesa</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                name="status"
                value={filters.status}
                label="Status"
                onChange={handleFilterChange}
              >
                <MenuItem value=""><em>Todos</em></MenuItem>
                <MenuItem value="PENDING">Pendente</MenuItem>
                <MenuItem value="APPROVED">Aprovado</MenuItem>
                <MenuItem value="REJECTED">Rejeitado</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Categoria</InputLabel>
              <Select
                name="category"
                value={filters.category}
                label="Categoria"
                onChange={handleFilterChange}
              >
                <MenuItem value=""><em>Todas</em></MenuItem>
                {categories.map((cat) => (
                  <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              size="small"
              label="Data Início"
              type="date"
              name="start_date"
              value={filters.start_date}
              onChange={handleFilterChange}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              size="small"
              label="Data Fim"
              type="date"
              name="end_date"
              value={filters.end_date}
              onChange={handleFilterChange}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              size="small"
              label="Valor Mínimo"
              type="number"
              name="min_value"
              value={filters.min_value}
              onChange={handleFilterChange}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              size="small"
              label="Valor Máximo"
              type="number"
              name="max_value"
              value={filters.max_value}
            onChange={handleFilterChange}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3} sx={{ display: 'flex', gap: 1 }}>
            <Button variant="contained" onClick={handleApplyFilters} disabled={isLoading}>Aplicar</Button>
            <Button variant="outlined" onClick={handleClearFilters} disabled={isLoading}>Limpar</Button>
          </Grid>
        </Grid>
      </Paper>

      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button variant="contained" onClick={() => handleOpenModal()}>Adicionar Lançamento</Button>
      </Box>

      <div style={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={entries}
          columns={columns}
          pageSizeOptions={[10, 25, 50]}
          paginationModel={{ page: pagination.currentPage - 1, pageSize: pagination.pageSize }}
          rowCount={pagination.totalItems}
          paginationMode="server"
          onPaginationModelChange={(newModel) => {
            dispatch(fetchFinancialEntries({ page: newModel.page + 1, page_size: newModel.pageSize, ...filters }));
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
            {currentEntry ? 'Editar Lançamento Financeiro' : 'Adicionar Novo Lançamento Financeiro'}
          </Typography>
          <form onSubmit={formik.handleSubmit}>
            <FormControl fullWidth margin="normal" error={formik.touched.entry_type && Boolean(formik.errors.entry_type)}>
              <InputLabel id="entry-type-label">Tipo de Lançamento</InputLabel>
              <Select
                labelId="entry-type-label"
                id="entry_type"
                name="entry_type"
                value={formik.values.entry_type}
                label="Tipo de Lançamento"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                <MenuItem value="REVENUE">Receita</MenuItem>
                <MenuItem value="EXPENSE">Despesa</MenuItem>
              </Select>
              {formik.touched.entry_type && formik.errors.entry_type && (
                <Typography color="error" variant="caption">{formik.errors.entry_type}</Typography>
              )}
            </FormControl>
            <TextField
              fullWidth
              margin="normal"
              label="Valor"
              name="value"
              type="number"
              value={formik.values.value}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.value && Boolean(formik.errors.value)}
              helperText={formik.touched.value && formik.errors.value}
            />
            <FormControl fullWidth margin="normal" error={formik.touched.category && Boolean(formik.errors.category)}>
              <InputLabel id="category-label">Categoria</InputLabel>
              <Select
                labelId="category-label"
                id="category"
                name="category"
                value={formik.values.category}
                label="Categoria"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                {categories.map((category) => (
                  <MenuItem key={category.id} value={category.id}>{category.name}</MenuItem>
                ))}
              </Select>
              {formik.touched.category && formik.errors.category && (
                <Typography color="error" variant="caption">{formik.errors.category}</Typography>
              )}
            </FormControl>
            <TextField
              fullWidth
              margin="normal"
              label="Descrição"
              name="description"
              value={formik.values.description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.description && Boolean(formik.errors.description)}
              helperText={formik.touched.description && formik.errors.description}
            />
            <TextField
              fullWidth
              margin="normal"
              label="Data"
              name="entry_date"
              type="date"
              value={formik.values.entry_date}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.entry_date && Boolean(formik.errors.entry_date)}
              helperText={formik.touched.entry_date && formik.errors.entry_date}
              InputLabelProps={{ shrink: true }}
            />
            <Box mt={2}>
              <input
                accept="image/*,application/pdf"
                style={{ display: 'none' }}
                id="attachment-upload"
                type="file"
                onChange={handleFileChange}
              />
              <label htmlFor="attachment-upload">
                <Button variant="outlined" component="span">
                  {formik.values.attachment ? 'Alterar Anexo' : 'Anexar Comprovante'}
                </Button>
              </label>
              {formik.values.attachment && (
                <Typography variant="body2" ml={2} display="inline">
                  {formik.values.attachment.name || 'Arquivo selecionado'}
                </Typography>
              )}
              {currentEntry?.attachment && !formik.values.attachment && (
                <Typography variant="body2" ml={2} display="inline">
                  Anexo atual: <a href={currentEntry.attachment} target="_blank" rel="noopener noreferrer">Ver</a>
                </Typography>
              )}
            </Box>
            <Box mt={3} display="flex" justifyContent="flex-end">
              <Button onClick={handleCloseModal} sx={{ mr: 2 }}>Cancelar</Button>
              <Button type="submit" variant="contained" disabled={isLoading}>
                {isLoading ? <CircularProgress size={24} /> : (currentEntry ? 'Salvar Alterações' : 'Adicionar')}
              </Button>
            </Box>
          </form>
        </Box>
      </Modal>

      <Dialog open={openDeleteDialog} onClose={handleCloseDeleteDialog}>
        <DialogTitle>Confirmar Exclusão</DialogTitle>
        <DialogContent>
          <Typography>Tem certeza que deseja excluir o lançamento de {entryToDelete?.value}?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog}>Cancelar</Button>
          <Button onClick={handleDeleteEntry} color="error" variant="contained" disabled={isLoading}>Excluir</Button>
        </DialogActions>
      </Dialog>

      <Modal open={openHistoryModal} onClose={handleCloseHistoryModal}>
        <Box sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 600,
          bgcolor: 'background.paper',
          boxShadow: 24,
          p: 4,
          maxHeight: '90vh',
          overflowY: 'auto'
        }}>
          <Typography variant="h6" component="h2" mb={2}>Histórico de Alterações</Typography>
          {historyData.length > 0 ? (
            <List>
              {historyData.map((item, index) => (
                <ListItem key={index} divider>
                  <ListItemText
                    primary={`Campo: ${item.field_name}`}
                    secondary={
                      <React.Fragment>
                        <Typography component="span" variant="body2" color="text.primary">
                          De: {item.old_value || 'Vazio'}
                        </Typography>
                        <br />
                        <Typography component="span" variant="body2" color="text.primary">
                          Para: {item.new_value || 'Vazio'}
                        </Typography>
                        <br />
                        <Typography component="span" variant="body2" color="text.secondary">
                          Por: {item.changed_by?.email || 'N/A'} em {format(new Date(item.changed_at), 'dd/MM/yyyy HH:mm')}
                        </Typography>
                      </React.Fragment>
                    }
                  />
                </ListItem>
              ))}
            </List>
          ) : (
            <Typography>Nenhum histórico de alterações para este lançamento.</Typography>
          )}
          <Box mt={3} display="flex" justifyContent="flex-end">
            <Button onClick={handleCloseHistoryModal} variant="contained">Fechar</Button>
          </Box>
        </Box>
      </Modal>
    </Box>
  );
};

export default FinancialEntriesPage;
