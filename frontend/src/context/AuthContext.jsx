import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AuthContext = createContext(null);

const mockUsers = [
  {
    id: 'U1',
    name: 'Sami BENJELLOUN',
    email: 'sami.benjelloun@example.com',
    password: 'admin123',
    role: 'Admin',
    permissions: ['Accès total', 'Gérer les filières', 'Gérer les utilisateurs', 'Voir le référentiel']
  },
  {
    id: 'U2',
    name: 'Nadia EL HAMDANI',
    email: 'nadia.elhamdani@example.com',
    password: 'enseignant123',
    role: 'Enseignant',
    permissions: ['Voir le dashboard', 'Voir le référentiel', 'Suivi pédagogique']
  },
  {
    id: 'U3',
    name: 'Karim BOUSSAID',
    email: 'karim.boussaid@example.com',
    password: 'assistant123',
    role: 'Assistant Pédagogique',
    permissions: ['Voir le dashboard', 'Voir le référentiel', 'Suivi pédagogique']
  }
];

function getStoredUser() {
  try {
    const stored = localStorage.getItem('esfppAuthUser');
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());

  useEffect(() => {
    if (user) {
      localStorage.setItem('esfppAuthUser', JSON.stringify(user));
    } else {
      localStorage.removeItem('esfppAuthUser');
    }
  }, [user]);

  const login = (email, password) => {
    const match = mockUsers.find(
      (candidate) => candidate.email.toLowerCase() === email.toLowerCase() && candidate.password === password
    );
    if (!match) {
      return { success: false, message: 'Identifiants invalides.' };
    }

    setUser(match);
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    window.history.pushState(null, '', '/login');
  };

  const allowedViews = useMemo(() => {
    if (!user) return ['login'];
    const views = ['dashboard'];
    if (user.role === 'Admin') {
      views.push('users', 'referentiel');
    } else {
      if (user.permissions.includes('Voir le référentiel')) {
        views.push('referentiel');
      }
      if (user.permissions.includes('Gérer les utilisateurs')) {
        views.push('users');
      }
    }
    return views;
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, login, logout, allowedViews }}>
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
