import api from './api';

export const adminService = {
  getAllUsers: (page: number = 1, limit: number = 20) =>
    api.get('/admin/users', { params: { page, limit } }),

  suspendUser: (userId: string) => api.post(`/admin/users/${userId}/suspend`),

  unsuspendUser: (userId: string) => api.post(`/admin/users/${userId}/unsuspend`),

  getAllAds: (page: number = 1, limit: number = 20) =>
    api.get('/admin/ads', { params: { page, limit } }),

  removeAd: (adId: string) => api.post(`/admin/ads/${adId}/remove`),

  getStatistics: () => api.get('/admin/statistics'),
};
