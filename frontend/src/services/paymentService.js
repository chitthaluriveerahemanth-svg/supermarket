import api from './api';

export const paymentService = {
  getAll: async () => {
    const response = await api.get('/payments');
    return response.data;
  },

  getByCustomer: async (customerId) => {
    const response = await api.get(`/payments/customer/${customerId}`);
    return response.data;
  },

  recordPayment: async (paymentData) => {
    const response = await api.post('/payments', paymentData);
    return response.data;
  },
};
