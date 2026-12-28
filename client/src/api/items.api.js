import client from './client.js';

export const getItems = (signal) => client.get('/api/items', { signal }).then((res) => res.data);

export const getMyItems = (signal) => client.get('/api/items/mine', { signal }).then((res) => res.data);

export const getItem = (id, signal) => client.get(`/api/items/${id}`, { signal }).then((res) => res.data);

export const createItem = (item) => client.post('/api/items', item).then((res) => res.data);

export const updateItem = (id, changes) => client.patch(`/api/items/${id}`, changes).then((res) => res.data);

export const deleteItem = (id) => client.delete(`/api/items/${id}`).then((res) => res.data);
