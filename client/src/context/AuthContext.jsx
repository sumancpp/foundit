import { createContext, useContext, useEffect, useState } from 'react';
import { getMe, login as apiLogin, register as apiRegister } from '../api/auth.api.js';
import { tokenStore } from '../api/client.js';
import { getErrorMessage } from '../utils/errorHandler.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(() => Boolean(tokenStore.get()));

  useEffect(() => {
    const token = tokenStore.get();
    if (!token) {
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    getMe(controller.signal)
      .then((user) => {
        if (!controller.signal.aborted) {
          setCurrentUser(user);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          tokenStore.clear();
          setCurrentUser(null);
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  async function register({ name, email, password }) {
    try {
      const { token, user } = await apiRegister({ name, email, password });
      if (token) tokenStore.set(token);
      setCurrentUser(user);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: getErrorMessage(error) };
    }
  }

  async function login({ email, password }) {
    try {
      const { token, user } = await apiLogin({ email, password });
      if (token) tokenStore.set(token);
      setCurrentUser(user);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: getErrorMessage(error) };
    }
  }

  function logout() {
    tokenStore.clear();
    window.localStorage.removeItem('foundit_session');
    setCurrentUser(null);
  }

  return (
    <AuthContext.Provider value={{ currentUser, isLoading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
