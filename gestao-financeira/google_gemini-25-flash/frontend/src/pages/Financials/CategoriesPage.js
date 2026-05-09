import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Button, Modal, TextField, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, Switch, FormControlLabel
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { toast } from 'react-toastify';

import { fetchCategories, createCategory, updateCategory, deleteCategory } from '../../features/financials/categorySlice';

const categoryValidationSchema = yup.object({
  name: yup.string().required('Nome da categoria é obrigatório'),
  is_expense: yup.boolean().required('Tipo é obrigatório'),
});

const CategoriesPage = () => {
  const dispatch = useDispatch();
  const { categories, isLoading } = useSelector((state) => state.categories);
  const { user } = useSelector((state) => state.auth);

  const [openModal, setOpenModal] = useState(false);
  const [currentCategory, setCurrentCategory] = useState(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  useEffect(() => {
    if (user && user.company) {
      dispatch(fetchCategories());
    }
  }, [dispatch, user]);

  const handleOpenModal = (category = null) => {
    setCurrentCategory(category);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setCurrentCategory(null);
    formik.resetForm();
  };

  const handleOpenDeleteDialog = (category) => {
    setCategoryToDelete(category);
    setOpenDeleteDialog(true);
  };

  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setCategoryToDelete(null);
  };

  const handleDeleteCategory = async () => {
    if (categoryToDelete) {
      await dispatch(deleteCategory(categoryToDelete.id));
      handleCloseDeleteDialog();
      dispatch(fetchCategories());
    }
  };

  const formik = useFormik({
    initialValues: {
      name: currentCategory?.name || '',
      is_expense: currentCategory?.is_expense ?? true,
    },
    validationSchema: categoryValidationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      if (currentCategory) {
        await dispatch(updateCategory({ id: currentCategory.id, categoryData: values }));
      } else {
        await dispatch(createCategory(values));
      }
      handleCloseModal();
      dispatch(fetchCategories());
    },
  });

  const columns = [
    { field: 'id', headerName: 'ID', width: 90 },
    { field: 'name', headerName: 'Nome', width: 250 },
    { field: 'is_expense', headerName: 'Tipo', width: 150, renderCell: (params) => (params.value ? 'Despesa' : 'Receita') },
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
      <Typography variant="h4" gutterBottom>Categorias</Typography>
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button variant="contained" onClick={() => handleOpenModal()}>Adicionar Categoria</Button>
      </Box>

      <div style={{ height: 400, width: '100%' }}>
        <DataGrid
          rows={categories}
          columns={columns}
          pageSizeOptions={[5, 10, 20]}
          initialState={{
            pagination: { paginationModel: { pageSize: 10 } },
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
          width: 400,
          bgcolor: 'background.paper',
          boxShadow: 24,
          p: 4,
        }}>
          <Typography variant="h6" component="h2" mb={2}>
            {currentCategory ? 'Editar Categoria' : 'Adicionar Nova Categoria'}
          </Typography>
          <form onSubmit={formik.handleSubmit}>
            <TextField
              fullWidth
              margin="normal"
              label="Nome da Categoria"
              name="name"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.name && Boolean(formik.errors.name)}
              helperText={formik.touched.name && formik.errors.name}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={formik.values.is_expense}
                  onChange={formik.handleChange}
                  name="is_expense"
                  color="primary"
                />
              }
              label={formik.values.is_expense ? 'Despesa' : 'Receita'}
              sx={{ mt: 2 }}
            />
            <Box mt={3} display="flex" justifyContent="flex-end">
              <Button onClick={handleCloseModal} sx={{ mr: 2 }}>Cancelar</Button>
              <Button type="submit" variant="contained" disabled={isLoading}>
                {isLoading ? <CircularProgress size={24} /> : (currentCategory ? 'Salvar Alterações' : 'Adicionar')}
              </Button>
            </Box>
          </form>
        </Box>
      </Modal>

      <Dialog open={openDeleteDialog} onClose={handleCloseDeleteDialog}>
        <DialogTitle>Confirmar Exclusão</DialogTitle>
        <DialogContent>
          <Typography>Tem certeza que deseja excluir a categoria "{categoryToDelete?.name}"?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog}>Cancelar</Button>
          <Button onClick={handleDeleteCategory} color="error" variant="contained" disabled={isLoading}>Excluir</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CategoriesPage;
