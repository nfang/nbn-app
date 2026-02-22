import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import API, { setAccessTokenGetter } from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const {
    isAuthenticated,
    isLoading: auth0Loading,
    loginWithRedirect,
    logout: auth0Logout,
    getAccessTokenSilently,
  } = useAuth0();
  const [business, setBusiness] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('nn_token'));
  const [role, setRole] = useState(localStorage.getItem('nn_role') || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setAccessTokenGetter(async () => {
      if (role === 'admin') return localStorage.getItem('nn_token');
      if (isAuthenticated) {
        return getAccessTokenSilently({
          authorizationParams: {
            audience: process.env.REACT_APP_AUTH0_AUDIENCE,
          },
        });
      }
      return null;
    });

    return () => {
      setAccessTokenGetter(null);
    };
  }, [role, isAuthenticated, getAccessTokenSilently]);

  const fetchMe = useCallback(async () => {
    if (role === 'admin') {
      setLoading(false);
      return;
    }

    if (auth0Loading) {
      setLoading(true);
      return;
    }

    if (!isAuthenticated && !token) {
      console.log('Auth: User not authenticated and no token found');

      setBusiness(null);
      setRole('');
      setLoading(false);
      return;
    }

    try {
      const { data } = await API.get('/auth/me');
      setBusiness(data);
      setRole('business');
      setToken('auth0_session');
      localStorage.setItem('nn_role', 'business');
    } catch {
      if (!isAuthenticated) {
        localStorage.removeItem('nn_token');
        localStorage.removeItem('nn_role');
        setToken(null);
        setRole('');
        setBusiness(null);
      }
    } finally {
      setLoading(false);
    }
  }, [token, role, isAuthenticated, auth0Loading]);

  useEffect(() => { fetchMe(); }, [fetchMe]);

  const startMagicLink = async (email) => {
    console.log('Auth: Starting magic link for:', email);

    await loginWithRedirect({
      authorizationParams: {
        redirect_uri: process.env.REACT_APP_AUTH0_CALLBACK_URL || `${window.location.origin}/verify`,
        audience: process.env.REACT_APP_AUTH0_AUDIENCE,
        connection: 'email',
        login_hint: email,
      },
    });
  };

  const login = (newToken, newBusiness, newRole = 'business') => {
    localStorage.setItem('nn_token', newToken);
    localStorage.setItem('nn_role', newRole);
    setToken(newToken);
    setRole(newRole);
    setBusiness(newBusiness);
  };

  const logout = () => {
    if (role === 'business' && isAuthenticated) {
      localStorage.removeItem('nn_role');
      setToken(null);
      setRole('');
      setBusiness(null);
      auth0Logout({ logoutParams: { returnTo: `${window.location.origin}/login` } });
      return;
    }

    localStorage.removeItem('nn_token');
    localStorage.removeItem('nn_role');
    setToken(null);
    setRole('');
    setBusiness(null);
  };

  return (
    <AuthContext.Provider value={{ business, token, role, loading, login, logout, startMagicLink, refetch: fetchMe }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
