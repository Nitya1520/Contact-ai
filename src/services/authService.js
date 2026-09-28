import axiosInstance from '../api/axios';

const authService = {
  login: async (email, password) => {
    const response = await axiosInstance.post('/api/auth/login/', { email, password });
    const { access, refresh } = response.data;
    
    localStorage.setItem('contactai_access_token', access);
    localStorage.setItem('contactai_refresh_token', refresh);
    
    // Fetch profile info immediately to build user session
    const profileResponse = await axiosInstance.get('/api/auth/profile/');
    const userData = profileResponse.data;
    localStorage.setItem('contactai_session', JSON.stringify(userData));
    
    return userData;
  },

  register: async (name, email, password, confirmPassword) => {
    const response = await axiosInstance.post('/api/auth/register/', {
      full_name: name,
      email,
      password,
      confirm_password: confirmPassword,
    });
    
    const { access, refresh, user } = response.data;
    
    localStorage.setItem('contactai_access_token', access);
    localStorage.setItem('contactai_refresh_token', refresh);
    localStorage.setItem('contactai_session', JSON.stringify(user));
    
    return user;
  },

  logout: async () => {
    const refresh = localStorage.getItem('contactai_refresh_token');
    try {
      if (refresh) {
        await axiosInstance.post('/api/auth/logout/', { refresh });
      }
    } catch (error) {
      console.error("Logout request error", error);
    } finally {
      localStorage.removeItem('contactai_access_token');
      localStorage.removeItem('contactai_refresh_token');
      localStorage.removeItem('contactai_session');
    }
  },

  getProfile: async () => {
    const response = await axiosInstance.get('/api/auth/profile/');
    return response.data;
  },

  updateProfile: async (name, email, avatarUrl) => {
    const response = await axiosInstance.put('/api/auth/profile/', {
      full_name: name,
      email,
      avatar_url: avatarUrl,
    });
    localStorage.setItem('contactai_session', JSON.stringify(response.data));
    return response.data;
  },

  changePassword: async (oldPassword, newPassword, confirmPassword) => {
    const response = await axiosInstance.post('/api/auth/password-change/', {
      old_password: oldPassword,
      new_password: newPassword,
      confirm_password: confirmPassword,
    });
    return response.data;
  },
};

export default authService;
