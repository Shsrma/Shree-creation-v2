import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearStoredToken = () => {
    sessionStorage.removeItem('shree_admin_token');
    localStorage.removeItem('shree_admin_token');
  };

  const checkSession = async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data?.success && res.data?.data) {
        setAdmin(res.data.data);
      } else {
        setAdmin(null);
      }
    } catch {
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkSession();
  }, []);

  const login = async (email, password, rememberMe = false) => {
    const res = await api.post('/auth/login', { email, password, rememberMe });
    if (res.data?.success && res.data?.data) {
      const { token, admin: adminData } = res.data.data;
      if (token) {
        if (rememberMe) {
          localStorage.setItem('shree_admin_token', token);
        } else {
          sessionStorage.setItem('shree_admin_token', token);
        }
      }
      setAdmin(adminData);
      return { success: true };
    }
    if (typeof res.data === 'string' && res.data.includes('<!doctype html>')) {
      return {
        success: false,
        message: 'Backend API is not connected. Set VITE_API_URL in Netlify environment variables to your deployed backend URL.',
      };
    }
    return { success: false, message: res.data?.message || 'Login failed' };
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore network error on logout
    }
    clearStoredToken();
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAuthenticated: !!admin,
        loading,
        login,
        logout,
        refreshProfile: checkSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
