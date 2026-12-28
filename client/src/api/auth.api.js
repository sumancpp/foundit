import client from './client.js';

const normalizeUser = (user) =>
  user
    ? {
        ...user,
        id: user.id ?? user._id,
      }
    : user;

const normalizeAuthResponse = (data) =>
  data?.user
    ? {
        ...data,
        user: normalizeUser(data.user),
      }
    : data;

// Each function returns only the response data, so pages never see Axios details.

export const register = (details) =>
  client.post('/api/auth/register', details).then((res) => normalizeAuthResponse(res.data));

export const login = (credentials) =>
  client.post('/api/auth/login', credentials).then((res) => normalizeAuthResponse(res.data));

export const getMe = (signal) =>
  client.get('/api/auth/me', { signal }).then((res) => normalizeUser(res.data.user ?? res.data));
