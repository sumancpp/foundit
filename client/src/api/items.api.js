import client from './client.js';

const CATEGORY_LABELS = {
  bags: 'Bags',
  bottles: 'Bottles',
  keys: 'Keys',
  umbrellas: 'Umbrellas',
  electronics: 'Electronics',
  cards: 'ID & Cards',
  clothing: 'Clothing',
  other: 'Other',
};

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

const normalizeStatus = (item) => {
  if (item.type === 'found') return 'Found';
  if (item.type === 'lost') return 'Lost';
  if (item.status === 'Found' || item.status === 'Lost') return item.status;
  return item.status ?? 'Lost';
};

const resolveItemImage = (item) => {
  if (item.imageUrl) return item.imageUrl;
  if (item.image) return item.image;
  const title = (item.name ?? item.title ?? '').toLowerCase();
  if (title.includes('calculator')) return '/images/calculator.svg';
  return CATEGORY_IMAGES[item.category] || '/images/placeholder.svg';
};

const normalizeItem = (item) => {
  if (!item) return item;
  const rawDate = item.date ?? item.createdAt;
  const ownerId =
    item.ownerId ??
    (typeof item.owner === 'object' ? item.owner?._id ?? item.owner?.id : item.owner) ??
    null;

  return {
    ...item,
    id: item.id ?? item._id,
    name: item.name ?? item.title,
    status: normalizeStatus(item),
    isReturned: item.status === 'returned' || Boolean(item.isReturned),
    category: CATEGORY_LABELS[item.category] ?? item.category,
    date: normalizeDate(rawDate),
    imageUrl: item.imageUrl || '',
    image: resolveItemImage(item),
    ownerId: ownerId != null ? String(ownerId) : null,
  };
};

const CATEGORY_TO_BACKEND = {
  Bags: 'bags',
  Bottles: 'bottles',
  Keys: 'keys',
  Umbrellas: 'umbrellas',
  Electronics: 'electronics',
  'ID & Cards': 'cards',
  Clothing: 'clothing',
  'Books & Stationery': 'other',
  Other: 'other',
};

const toBackendItemPayload = (item) => ({
  type: (item.type ?? item.status ?? 'lost').toLowerCase(),
  title: (item.title ?? item.name ?? '').trim(),
  category: CATEGORY_TO_BACKEND[item.category] ?? String(item.category ?? 'other').toLowerCase(),
  description: (item.description ?? '').trim(),
  location: (item.location ?? '').trim(),
  date: item.date,
  imageUrl: typeof item.imageUrl === 'string' ? item.imageUrl : '',
});

export const getItems = (signal) =>
  client.get('/api/items', { signal }).then((res) => (res.data.items ?? res.data).map(normalizeItem));

export const getMyItems = (signal) =>
  client.get('/api/items/mine', { signal }).then((res) => (res.data.items ?? res.data).map(normalizeItem));

export const getItem = (id, signal) =>
  client.get(`/api/items/${id}`, { signal }).then((res) => normalizeItem(res.data.item ?? res.data));

export const createItem = (item) =>
  client
    .post('/api/items', toBackendItemPayload(item))
    .then((res) => normalizeItem(res.data.item ?? res.data));

export const updateItem = (id, changes) => {
  const payload =
    changes && changes.status !== 'returned' && ('name' in changes || 'title' in changes || 'imageUrl' in changes)
      ? toBackendItemPayload(changes)
      : changes;
  return client
    .patch(`/api/items/${id}`, payload)
    .then((res) => normalizeItem(res.data.item ?? res.data));
};

export const deleteItem = (id) => client.delete(`/api/items/${id}`).then((res) => res.data);
