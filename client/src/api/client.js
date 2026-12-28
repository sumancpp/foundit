import axios from 'axios';
import { mockAdapter } from '../data/mockServer.js';

// The one place where Axios is configured. Every API file imports this client.

const TOKEN_KEY = 'foundit_token';

export const tokenStore = {
  get: () => window.localStorage.getItem(TOKEN_KEY),
  set: (token) => window.localStorage.setItem(TOKEN_KEY, token),
  clear: () => window.localStorage.removeItem(TOKEN_KEY),
};

// The mock server is used unless .env says VITE_USE_MOCK=false.
const useMock = import.meta.env.VITE_USE_MOCK !== 'false';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000',
  timeout: 10000,
  // An "adapter" is the part of Axios that sends the request.
  ...(useMock && { adapter: mockAdapter }),
});

// Runs before every request: attach the signed-in user's token.
client.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Runs after every response: a 401 means the token is no longer valid.
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) tokenStore.clear();
    return Promise.reject(error);
  },
);

export default client;
