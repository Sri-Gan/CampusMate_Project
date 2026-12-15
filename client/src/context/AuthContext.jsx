import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('campusmate_user') || 'null'); }
    catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('campusmate_token');
    if (!token) { setLoading(false); return; }
    api.get('/auth/me')
      .then((profile) => {
        const nextUser = { id: profile.id, name: profile.name, email: profile.email };
        setUser(nextUser);
        localStorage.setItem('campusmate_user', JSON.stringify(nextUser));
      })
      .catch(() => {
        localStorage.removeItem('campusmate_token');
        localStorage.removeItem('campusmate_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => setUser(null);
    window.addEventListener('campusmate:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('campusmate:unauthorized', handleUnauthorized);
  }, []);

  async function signIn(email, password) {
    const result = await api.post('/auth/login', { email, password });
    localStorage.setItem('campusmate_token', result.token);
    localStorage.setItem('campusmate_user', JSON.stringify(result.user));
    setUser(result.user);
    return result.user;
  }

  async function signUp(name, email, password) {
    const result = await api.post('/auth/register', { name, email, password });
    localStorage.setItem('campusmate_token', result.token);
    localStorage.setItem('campusmate_user', JSON.stringify(result.user));
    setUser(result.user);
    return result.user;
  }

  function signOut() {
    localStorage.removeItem('campusmate_token');
    localStorage.removeItem('campusmate_user');
    setUser(null);
  }

  const value = useMemo(() => ({ user, loading, signIn, signUp, signOut }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
