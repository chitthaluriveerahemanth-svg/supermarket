import api from './api';

export const notificationService = {
  getAll: async () => {
    const response = await api.get('/notifications');
    return response.data;
  },

  getByCustomer: async (customerId) => {
    const response = await api.get(`/notifications/customer/${customerId}`);
    return response.data;
  },

  create: async (notificationData) => {
    const response = await api.post('/notifications', notificationData);
    return response.data;
  },

  markAsRead: async (id) => {
    const response = await api.put(`/notifications/${id}/read`);
    return response.data;
  },

  markAllAsRead: async (customerId) => {
    const url = customerId
      ? `/notifications/customer/${customerId}/read-all`
      : '/notifications/read-all';
    const response = await api.put(url);
    return response.data;
  },
};
