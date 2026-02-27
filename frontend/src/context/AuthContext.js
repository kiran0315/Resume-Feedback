import React, { createContext, useContext, useState, useEffect } from 'react';
import { getMe } from '../api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('rf_token');
    if (token) {
      getMe()
        .then(r => setUser(r.data.user))
        .catch(() => localStorage.removeItem('rf_token'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  // Unified login function — works whether called as login(token, user) or loginUser(token, user)
  const login = (token, userData) => {
    localStorage.setItem('rf_token', token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('rf_token');
    setUser(null);
  };

  const updateUser = (data) => setUser(prev => ({ ...prev, ...data }));

  return (
    <AuthContext.Provider value={{ user, setUser, login, loginUser: login, logout, updateUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);