import React, { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    const active = localStorage.getItem('contactai_session');
    return active ? JSON.parse(active) : null;
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // If we have an active access token, verify or reload profile
    const token = localStorage.getItem('contactai_access_token');
    if (token) {
      authService.getProfile()
        .then((profile) => {
          setCurrentUser(profile);
          localStorage.setItem('contactai_session', JSON.stringify(profile));
        })
        .catch((err) => {
          console.error("Session verification failed", err);
          // Token expired or invalid
          localStorage.removeItem('contactai_access_token');
          localStorage.removeItem('contactai_refresh_token');
          localStorage.removeItem('contactai_session');
          setCurrentUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    try {
      const user = await authService.login(email, password);
      setCurrentUser(user);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.detail || err.response?.data?.non_field_errors?.[0] || 'Invalid email or password.'
      };
    }
  };

  const register = async (name, email, password) => {
    try {
      const user = await authService.register(name, email, password, password);
      setCurrentUser(user);
      return { success: true };
    } catch (err) {
      // Collect field specific validation errors from Django DRF
      let message = 'Registration failed.';
      if (err.response?.data) {
        const errors = err.response.data;
        if (typeof errors === 'object') {
          const firstKey = Object.keys(errors)[0];
          const errorVal = errors[firstKey];
          message = `${firstKey}: ${Array.isArray(errorVal) ? errorVal[0] : errorVal}`;
        }
      }
      return { success: false, message };
    }
  };

  const logout = async () => {
    await authService.logout();
    setCurrentUser(null);
  };

  const updateProfile = async (name, email) => {
    try {
      const updated = await authService.updateProfile(name, email, currentUser?.avatar_url);
      setCurrentUser(updated);
      return { success: true };
    } catch (err) {
      return { success: false, message: 'Failed to update profile.' };
    }
  };

  const updateAvatar = async (avatarUrl) => {
    try {
      const updated = await authService.updateProfile(currentUser?.full_name, currentUser?.email, avatarUrl);
      setCurrentUser(updated);
      return { success: true };
    } catch (err) {
      return { success: false, message: 'Failed to update avatar.' };
    }
  };

  const changePassword = async (oldPassword, newPassword) => {
    try {
      await authService.changePassword(oldPassword, newPassword, newPassword);
      return { success: true };
    } catch (err) {
      let message = 'Failed to change password.';
      if (err.response?.data) {
        const errors = err.response.data;
        if (errors.old_password) message = errors.old_password[0];
        else if (errors.new_password) message = errors.new_password[0];
      }
      return { success: false, message };
    }
  };

  const saveSettings = (settings) => {
    // Save locally or mock settings save
    const updated = { ...currentUser, settings };
    setCurrentUser(updated);
    localStorage.setItem('contactai_session', JSON.stringify(updated));
  };

  const deleteAccount = () => {
    // Delete account locally (if desired, or backend call)
    logout();
    return { success: true };
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      loading,
      login,
      register,
      logout,
      updateProfile,
      updateAvatar,
      changePassword,
      saveSettings,
      deleteAccount
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
