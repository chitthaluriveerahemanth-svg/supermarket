import api from './api';

export const dashboardService = {
  getAdminDashboard: async () => {
    const response = await api.get('/dashboard/admin');
    return response.data;
  },

  getCustomerDashboard: async (customerId) => {
    const response = await api.get(`/dashboard/customer/${customerId}`);
    return response.data;
  },
};
