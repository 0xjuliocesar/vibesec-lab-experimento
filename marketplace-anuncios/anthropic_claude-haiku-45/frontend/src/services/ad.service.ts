import api from './api';

export const adService = {
  createAd: (data: any) => api.post('/ads', data),

  getAds: (filters: any) => api.get('/ads', { params: filters }),

  getAdById: (adId: string) => api.get(`/ads/${adId}`),

  updateAd: (adId: string, data: any) => api.put(`/ads/${adId}`, data),

  deleteAd: (adId: string) => api.delete(`/ads/${adId}`),

  getSellerAds: (sellerId: string) => api.get(`/ads/seller/${sellerId}`),

  markAsSold: (adId: string) => api.post(`/ads/${adId}/mark-sold`),
};
