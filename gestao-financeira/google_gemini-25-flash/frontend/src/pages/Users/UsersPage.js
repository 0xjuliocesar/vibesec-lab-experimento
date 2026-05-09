import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Button, Modal, TextField, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, FormControl, InputLabel, Select, MenuItem
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { toast } from 'react-toastify';

import { fetchCompanyUsers, inviteUser, updateUserRole, deleteUser } from '../../features/users/userManagementSlice';

const inviteValidationSchema = yup.object({
  email: yup.string().email('Enter a valid email').required('Email is required'),
  role: yup.string().required('Role is required'),
});

const UsersPage = () => {
  const dispatch = useDispatch();
  const { users, isLoading } = useSelector((state) => state.userManagement);
  const { user: currentUser } = useSelector((state) => state.auth);

  const [openInviteModal, setOpenInviteModal] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [openEditRoleModal, setOpenEditRoleModal] = useState(false);
  const [userToEditRole, setUserToEditRole] = useState(null);

  const isOwner = currentUser?.role === 'OWNER';

  useEffect(() => {
    if (currentUser && currentUser.company) {
      dispatch(fetchCompanyUsers());
    }
  }, [dispatch, currentUser]);

  const handleOpenInviteModal = () => {
    setOpenInviteModal(true);
  };

  const handleCloseInviteModal = () => {
    setOpenInviteModal(false);
    inviteFormik.resetForm();
  };

  const handleOpenEditRoleModal = (user) => {
    setUserToEditRole(user);
    setOpenEditRoleModal(true);
  };

  const handleCloseEditRoleModal = () => {
    setOpenEditRoleModal(false);
    setUserToEditRole(null);
    editRoleFormik.resetForm();
  };

  const handleOpenDeleteDialog = (user) => {
    setUserToDelete(user);
    setOpenDeleteDialog(true);
  };

  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setUserToDelete(null);
  };

  const handleDeleteUser = async () => {
    if (userToDelete) {
      await dispatch(deleteUser(userToDelete.id));
      handleCloseDeleteDialog();
      dispatch(fetchCompanyUsers());
    }
  };

  const inviteFormik = useFormik({
    initialValues: {
      email: '',
      role: 'OPERATOR',
    },
    validationSchema: inviteValidationSchema,
    onSubmit: async (values) => {
      await dispatch(inviteUser(values));
      handleCloseInviteModal();
      dispatch(fetchCompanyUsers());
    },
  });

  const editRoleFormik = useFormik({
    initialValues: {
      role: userToEditRole?.role || 'OPERATOR',
    },
    validationSchema: yup.object({ role: yup.string().required('Role is required') }),
    enableReinitialize: true,
    onSubmit: async (values) => {
      if (userToEditRole) {
        await dispatch(updateUserRole({ id: userToEditRole.id, role: values.role }));
        handleCloseEditRoleModal();
        dispatch(fetchCompanyUsers());
      }
    },
  });

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'email', headerName: 'Email', width: 250 },
    { field: 'first_name', headerName: 'Primeiro Nome', width: 150 },
    { field: 'last_name', headerName: 'Sobrenome', width: 150 },
    { field: 'role', headerName: 'Função', width: 150 },
    { field: 'is_active', headerName: 'Ativo', width: 100, type: 'boolean' },
    { field: 'date_joined', headerName: 'Desde', width: 180, valueFormatter: (params) => params.value ? format(new Date(params.value), 'dd/MM/yyyy HH:mm') : 'N/A' },
    {
      field: 'actions',
      headerName: 'Ações',
      width: 200,
      renderCell: (params) => (
        <Box>
          {isOwner && params.row.id !== currentUser.id && (
            <>
              <Button onClick={() => handleOpenEditRoleModal(params.row)} size="small">Editar Função</Button>
              <Button onClick={() => handleOpenDeleteDialog(params.row)} size="small" color="error">Excluir</Button>
            </>
          )}
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Gestão de Usuários</Typography>
      {isOwner && (
        <Box display="flex" justifyContent="flex-end" mb={2}>
          <Button variant="contained" onClick={handleOpenInviteModal}>Convidar Usuário</Button>
        </Box>
      )}

      <div style={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={users}
          columns={columns}
          pageSizeOptions={[10, 25, 50]}
          initialState={{
            pagination: { paginationModel: { pageSize: 10 } },
          }}
          loading={isLoading}
          disableRowSelectionOnClick
        />
      </div>

      <Modal open={openInviteModal} onClose={handleCloseInviteModal}>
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
          <Typography variant="h6" component="h2" mb={2}>Convidar Novo Usuário</Typography>
          <form onSubmit={inviteFormik.handleSubmit}>
            <TextField
              fullWidth
              margin="normal"
              label="Email do Usuário"
              name="email"
              value={inviteFormik.values.email}
              onChange={inviteFormik.handleChange}
              onBlur={inviteFormik.handleBlur}
              error={inviteFormik.touched.email && Boolean(inviteFormik.errors.email)}
              helperText={inviteFormik.touched.email && inviteFormik.errors.email}
            />
            <FormControl fullWidth margin="normal" error={inviteFormik.touched.role && Boolean(inviteFormik.errors.role)}>
              <InputLabel id="role-label">Função</InputLabel>
              <Select
                labelId="role-label"
                id="role"
                name="role"
                value={inviteFormik.values.role}
                label="Função"
                onChange={inviteFormik.handleChange}
                onBlur={inviteFormik.handleBlur}
              >
                <MenuItem value="OPERATOR">Operador</MenuItem>
                <MenuItem value="ACCOUNTANT">Contador</MenuItem>
              </Select>
              {inviteFormik.touched.role && inviteFormik.errors.role && (
                <Typography color="error" variant="caption">{inviteFormik.errors.role}</Typography>
              )}
            </FormControl>
            <Box mt={3} display="flex" justifyContent="flex-end">
              <Button onClick={handleCloseInviteModal} sx={{ mr: 2 }}>Cancelar</Button>
              <Button type="submit" variant="contained" disabled={isLoading}>
                {isLoading ? <CircularProgress size={24} /> : 'Enviar Convite'}
              </Button>
            </Box>
          </form>
        </Box>
      </Modal>

      <Modal open={openEditRoleModal} onClose={handleCloseEditRoleModal}>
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
          <Typography variant="h6" component="h2" mb={2}>Editar Função do Usuário: {userToEditRole?.email}</Typography>
          <form onSubmit={editRoleFormik.handleSubmit}>
            <FormControl fullWidth margin="normal" error={editRoleFormik.touched.role && Boolean(editRoleFormik.errors.role)}>
              <InputLabel id="edit-role-label">Função</InputLabel>
              <Select
                labelId="edit-role-label"
                id="role"
                name="role"
                value={editRoleFormik.values.role}
                label="Função"
                onChange={editRoleFormik.handleChange}
                onBlur={editRoleFormik.handleBlur}
              >
                <MenuItem value="OPERATOR">Operador</MenuItem>
                <MenuItem value="ACCOUNTANT">Contador</MenuItem>
              </Select>
              {editRoleFormik.touched.role && editRoleFormik.errors.role && (
                <Typography color="error" variant="caption">{editRoleFormik.errors.role}</Typography>
              )}
            </FormControl>
            <Box mt={3} display="flex" justifyContent="flex-end">
              <Button onClick={handleCloseEditRoleModal} sx={{ mr: 2 }}>Cancelar</Button>
              <Button type="submit" variant="contained" disabled={isLoading}>
                {isLoading ? <CircularProgress size={24} /> : 'Salvar Alterações'}
              </Button>
            </Box>
          </form>
        </Box>
      </Modal>

      <Dialog open={openDeleteDialog} onClose={handleCloseDeleteDialog}>
        <DialogTitle>Confirmar Exclusão</DialogTitle>
        <DialogContent>
          <Typography>Tem certeza que deseja excluir o usuário "{userToDelete?.email}"?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog}>Cancelar</Button>
          <Button onClick={handleDeleteUser} color="error" variant="contained" disabled={isLoading}>Excluir</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UsersPage;
