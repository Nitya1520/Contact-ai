import axiosInstance from '../api/axios';

const contactService = {
  getContacts: async (params = {}) => {
    // Map parameter names if necessary (e.g. phone_number)
    const response = await axiosInstance.get('/api/contacts/', { params });
    return response.data; // Handles paginated data { count, next, previous, results }
  },

  getContact: async (id) => {
    const response = await axiosInstance.get(`/api/contacts/${id}/`);
    return response.data;
  },

  createContact: async (data) => {
    // Map phone to phone_number for backend compatibility
    const payload = {
      name: data.name,
      phone_number: data.phone || data.phone_number,
      email: data.email || null,
      designation: data.designation || null,
      company: data.company || null,
      notes: data.notes || '',
      tags: data.tags || [],
      is_favorite: data.is_favorite || false,
    };
    const response = await axiosInstance.post('/api/contacts/', payload);
    return response.data;
  },

  updateContact: async (id, data) => {
    const payload = {
      name: data.name,
      phone_number: data.phone || data.phone_number,
      email: data.email || null,
      designation: data.designation || null,
      company: data.company || null,
      notes: data.notes || '',
      tags: data.tags || [],
      is_favorite: data.is_favorite || false,
    };
    const response = await axiosInstance.put(`/api/contacts/${id}/`, payload);
    return response.data;
  },

  deleteContact: async (id) => {
    const response = await axiosInstance.delete(`/api/contacts/${id}/`);
    return response.data;
  },

  toggleFavorite: async (id, currentStatus) => {
    const response = await axiosInstance.patch(`/api/contacts/${id}/`, {
      is_favorite: !currentStatus
    });
    return response.data;
  },

  getInsights: async () => {
    const response = await axiosInstance.post('/api/contacts/insights/');
    return response.data;
  },

  importCSV: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await axiosInstance.post('/api/contacts/import-csv/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }
};

export default contactService;
