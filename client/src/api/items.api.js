import client from './client.js';

const CATEGORY_IMAGES = {
  bags: '/images/backpack.svg',
  bottles: '/images/bottle.svg',
  keys: '/images/keys.svg',
  umbrellas: '/images/umbrella.svg',
  electronics: '/images/headphones.svg',
  cards: '/images/id-card.svg',
  clothing: '/images/hoodie.svg',
  other: '/images/placeholder.svg',
};

const normalizeDate = (value) => {
  if (!value) return '';
  const match = String(value).match(/^\d{4}-\d{2}-\d{2}/);
  if (match) return match[0];
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? '' : parsed.toISOString().slice(0, 10);
};

const normalizeItem = (item) => {
  if (!item) return item;
  const rawDate = item.date ?? item.createdAt;
  return {
    ...item,
    id: item.id ?? item._id,
    name: item.name ?? item.title,
    date: normalizeDate(rawDate),
    image: item.image || CATEGORY_IMAGES[item.category] || '/images/placeholder.svg',
  };
};

export const getItems = (signal) =>
  client.get('/api/items', { signal }).then((res) => (res.data.items ?? res.data).map(normalizeItem));

export const getMyItems = (signal) =>
  client.get('/api/items/mine', { signal }).then((res) => (res.data.items ?? res.data).map(normalizeItem));

export const getItem = (id, signal) =>
  client.get(`/api/items/${id}`, { signal }).then((res) => normalizeItem(res.data.item ?? res.data));

export const createItem = (item) =>
  client.post('/api/items', item).then((res) => normalizeItem(res.data.item ?? res.data));

export const updateItem = (id, changes) =>
  client.patch(`/api/items/${id}`, changes).then((res) => normalizeItem(res.data.item ?? res.data));

export const deleteItem = (id) => client.delete(`/api/items/${id}`).then((res) => res.data);
