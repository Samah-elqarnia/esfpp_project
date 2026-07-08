import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

function getStoredAuth() {
  try {
    const token = localStorage.getItem('authToken');
    const user = localStorage.getItem('authUser');
    if (!token || !user) return null;
    return { token, user: JSON.parse(user) };
  } catch (error) {
    return null;
  }
}

function isTokenExpired(token) {
  try {
    const payload = token.split('.')[1];
    if (!payload) return true;
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return decoded.exp && Date.now() >= decoded.exp * 1000;
  } catch (error) {
    return true;
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    const stored = getStoredAuth();
    if (!stored || isTokenExpired(stored.token)) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUser');
      return null;
    }
    return stored;
  });

  useEffect(() => {
    if (auth) {
      localStorage.setItem('authToken', auth.token);
      localStorage.setItem('authUser', JSON.stringify(auth.user));
    } else {
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUser');
    }
  }, [auth]);

  const login = async (email, password) => {
    try {
      const response = await authService.login(email, password);
      console.log(response.data)
      if (!response?.token || !response?.user) {
        return { success: false, message: 'Réponse invalide du serveur.' };
      }
      setAuth({ token: response.token, user: response.user });
      return { success: true };
    } catch (error) {
      const isInactive = error?.status === 403;
      const message = isInactive
        ? (error?.data?.error || 'Votre compte est désactivé. Contactez votre administrateur.')
        : (error?.data?.message || error.message || 'Identifiants invalides.');
      return { success: false, message };
    }
  };

  const logout = () => {
    setAuth(null);
    window.history.pushState(null, '', '/login');
    window.location.reload();
  };

  const isAuthenticated = useMemo(() => !!auth?.token && !!auth?.user && !isTokenExpired(auth.token), [auth]);

  const isAdmin = useMemo(() => auth?.user?.role === 'ADMIN', [auth]);

  const hasPermission = (permission) => {
    if (!auth?.user) return false;
    if (auth.user.role === 'ADMIN') return true;
    return Array.isArray(auth.user.permissions) && auth.user.permissions.includes(permission);
  };

  const allowedViews = useMemo(() => {
    if (!auth?.user) return ['login'];
    const views = ['dashboard'];
    if (auth.user.role === 'ADMIN') {
      views.push('users', 'referentiel');
    } else {
      if (hasPermission('VOIR_REFERENTIEL')) {
        views.push('referentiel');
      }
      if (hasPermission('GERER_UTILISATEURS')) {
        views.push('users');
      }
    }
    return views;
  }, [auth, hasPermission]);

  return (
    <AuthContext.Provider value={{
      user: auth?.user || null,
      token: auth?.token || null,
      isAuthenticated,
      isAdmin,
      hasPermission,
      login,
      logout,
      allowedViews,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
