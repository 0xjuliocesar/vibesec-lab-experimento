import api from './api';

export const userService = {
  getProfile: () => api.get('/users/profile'),

  updateProfile: (data: any) => api.put('/users/profile', data),

  changePassword: (currentPassword: string, newPassword: string) =>
    api.post('/users/change-password', { currentPassword, newPassword }),

  getUserPublicProfile: (userId: string) => api.get(`/users/${userId}`),
};
