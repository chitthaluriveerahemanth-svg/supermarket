import React, { createContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const stored = authService.getStoredUser();
      if (stored && localStorage.getItem('token')) {
        setUser(stored);
        // Verify token in background
        try {
          const freshProfile = await authService.getCurrentUser();
          setUser((prev) => ({ ...prev, ...freshProfile }));
          localStorage.setItem('user', JSON.stringify({ ...stored, ...freshProfile }));
        } catch (err) {
          console.warn('Session verification failed, logging out');
          authService.logout();
          setUser(null);
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (username, password) => {
    const data = await authService.login(username, password);
    setUser(data);
    return data;
  };

  const register = async (userData) => {
    const data = await authService.register(userData);
    setUser(data);
    return data;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const updateUserProfile = async (profileData) => {
    const updated = await authService.updateProfile(profileData);
    setUser((prev) => ({ ...(prev || {}), ...updated }));
    return updated;
  };

  const role = user?.role || '';
  const isAdmin = role === 'ROLE_ADMIN' || role === 'ADMIN';
  const isCustomer = role === 'ROLE_CUSTOMER' || role === 'CUSTOMER';
  const customerId = user?.customerId || null;

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        customerId,
        isAdmin,
        isCustomer,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        updateUserProfile,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
