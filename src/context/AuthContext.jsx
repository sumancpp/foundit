import { createContext, useContext } from 'react';
import useLocalStorage from '../hooks/useLocalStorage.js';

// DEMO ONLY: accounts and passwords live in this browser's LocalStorage as
// plain text. A real app must check passwords on a server.

const AuthContext = createContext(null);
const NO_USERS = [];

export function AuthProvider({ children }) {
  const [users, setUsers] = useLocalStorage('foundit_users', NO_USERS);
  const [sessionId, setSessionId] = useLocalStorage('foundit_session', null);

  const currentUser = users.find((user) => user.id === sessionId) ?? null;

  function register({ name, email, password }) {
    const cleanEmail = email.trim().toLowerCase();
    if (users.some((user) => user.email === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const user = { id: crypto.randomUUID?.() ?? String(Date.now()), name: name.trim(), email: cleanEmail, password };
    if (!setUsers([...users, user]) || !setSessionId(user.id)) {
      return { ok: false, error: 'Your browser could not save the account.' };
    }
    return { ok: true };
  }

  function login({ email, password }) {
    const cleanEmail = email.trim().toLowerCase();
    const user = users.find((u) => u.email === cleanEmail && u.password === password);
    if (!user) return { ok: false, error: 'Email or password is incorrect.' };
    if (!setSessionId(user.id)) return { ok: false, error: 'Your browser could not sign you in.' };
    return { ok: true };
  }

  const logout = () => setSessionId(null);

  return (
    <AuthContext.Provider value={{ currentUser, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
