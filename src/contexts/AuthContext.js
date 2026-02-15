import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import API from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [business, setBusiness] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('nn_token'));
  const [role, setRole] = useState(localStorage.getItem('nn_role') || '');
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    if (!token || role === 'admin') {
      setLoading(false);
      return;
    }
    try {
      const { data } = await API.get('/auth/me');
      setBusiness(data);
    } catch {
      localStorage.removeItem('nn_token');
      localStorage.removeItem('nn_role');
      setToken(null);
      setRole('');
      setBusiness(null);
    } finally {
      setLoading(false);
    }
  }, [token, role]);

  useEffect(() => { fetchMe(); }, [fetchMe]);

  const login = (newToken, newBusiness, newRole = 'business') => {
    localStorage.setItem('nn_token', newToken);
    localStorage.setItem('nn_role', newRole);
    setToken(newToken);
    setRole(newRole);
    setBusiness(newBusiness);
  };

  const logout = () => {
    localStorage.removeItem('nn_token');
    localStorage.removeItem('nn_role');
    setToken(null);
    setRole('');
    setBusiness(null);
  };

  return (
    <AuthContext.Provider value={{ business, token, role, loading, login, logout, refetch: fetchMe }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
