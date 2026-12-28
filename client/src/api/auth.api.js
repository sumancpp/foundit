import client from './client.js';

// Each function returns only the response data, so pages never see Axios details.

export const register = (details) => client.post('/api/auth/register', details).then((res) => res.data);

export const login = (credentials) => client.post('/api/auth/login', credentials).then((res) => res.data);

export const getMe = (signal) => client.get('/api/auth/me', { signal }).then((res) => res.data);
