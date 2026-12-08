import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('hc_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('hc_token')));

  const refreshProfile = useCallback(async () => {
    const token = localStorage.getItem('hc_token');
    if (!token) {
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/users/profile');
      setUser(data.data.user);
      setProfile(data.data.profile);
      localStorage.setItem('hc_user', JSON.stringify(data.data.user));
      return data.data;
    } catch {
      localStorage.removeItem('hc_token');
      localStorage.removeItem('hc_user');
      setUser(null);
      setProfile(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('hc_token', data.data.token);
    localStorage.setItem('hc_user', JSON.stringify(data.data.user));
    setUser(data.data.user);
    setProfile(data.data.profile || null);
    return data.data;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('hc_token', data.data.token);
    localStorage.setItem('hc_user', JSON.stringify(data.data.user));
    setUser(data.data.user);
    return data.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore network failure on logout
    }
    localStorage.removeItem('hc_token');
    localStorage.removeItem('hc_user');
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
