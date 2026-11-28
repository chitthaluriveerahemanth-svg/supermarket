import api from './api';

export const purchaseService = {
  getAll: async () => {
    const response = await api.get('/purchases');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/purchases/${id}`);
    return response.data;
  },

  getByCustomer: async (customerId) => {
    const response = await api.get(`/purchases/customer/${customerId}`);
    return response.data;
  },

  create: async (purchaseData) => {
    const response = await api.post('/purchases', purchaseData);
    return response.data;
  },
};
