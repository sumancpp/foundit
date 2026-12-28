// A pretend backend for development. It answers the same URLs as the real API.
// It keeps its data in LocalStorage, under the same keys the older pages use,
// so converted and unconverted pages see the same items during the changeover.
// The real app's database will be on the server. Nothing here is secure.
//
// PROVISIONAL: field names, status codes and rules still need the project PDF.

import { AxiosError, CanceledError } from 'axios';
import { initialItems } from './mockItems.js';
import { validateItem, validateLogin, validateRegister } from '../utils/validation.js';

const DELAY_MS = 300; // long enough to see loading states

const load = (key, fallback) => {
  try {
    return JSON.parse(window.localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const save = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    fail(507, 'Browser storage is full. Delete an old item or use no photo.');
  }
};

const db = {
  items: () => load('foundit_items', initialItems),
  users: () => load('foundit_users', []),
  claims: () => load('foundit_claims', []),
  saveItems: (value) => save('foundit_items', value),
  saveUsers: (value) => save('foundit_users', value),
  saveClaims: (value) => save('foundit_claims', value),
};

function fail(status, message) {
  throw { status, data: { message } };
}
const ok = (data, status = 200) => ({ status, data });
const newId = (prefix) => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
const publicUser = ({ id, name, email }) => ({ id, name, email });
const session = (user) => ({ token: `mock-token-${user.id}`, user: publicUser(user) });

function requireUser(token) {
  const user = db.users().find((u) => `mock-token-${u.id}` === token);
  if (!user) fail(401, 'Sign in to continue.');
  return user;
}

function findItem(id) {
  return db.items().find((item) => item.id === id) ?? fail(404, 'Item not found.');
}

function findOwnItem(id, user) {
  const item = findItem(id);
  if (item.ownerId !== user.id) fail(403, 'You can only change your own items.');
  return item;
}

// Only these fields can be set by the person sending the request.
const ITEM_FIELDS = ['name', 'description', 'category', 'status', 'location', 'date', 'contactEmail', 'image'];
const pickItemFields = (body) =>
  Object.fromEntries(ITEM_FIELDS.filter((key) => key in body).map((key) => [key, body[key]]));

function checkItem(item) {
  const blank = { name: '', description: '', category: '', status: '', location: '', date: '', contactEmail: '' };
  const [message] = Object.values(validateItem({ ...blank, ...item }));
  if (message) fail(400, message);
}

// A claim is sent back together with its item and the person who made it.
function expandClaim(claim) {
  const claimant = db.users().find((u) => u.id === claim.claimantId);
  return {
    ...claim,
    item: db.items().find((item) => item.id === claim.itemId) ?? null,
    claimant: claimant ? publicUser(claimant) : null,
  };
}

// [method, URL pattern, handler]. "/api/items/mine" must come before "/api/items/:id".
const routes = [
  ['post', /^\/api\/auth\/register$/, ({ body }) => {
    const details = { name: '', email: '', password: '', ...body };
    const [message] = Object.values(validateRegister({ ...details, confirmPassword: details.password }));
    if (message) fail(400, message);
    const email = details.email.trim().toLowerCase();
    const users = db.users();
    if (users.some((u) => u.email === email)) fail(409, 'An account with this email already exists.');
    const user = { id: newId('user'), name: details.name.trim(), email, password: details.password };
    db.saveUsers([...users, user]);
    return ok(session(user), 201);
  }],

  ['post', /^\/api\/auth\/login$/, ({ body }) => {
    const details = { email: '', password: '', ...body };
    const [message] = Object.values(validateLogin(details));
    if (message) fail(400, message);
    const email = details.email.trim().toLowerCase();
    const user = db.users().find((u) => u.email === email && u.password === details.password);
    if (!user) fail(401, 'Email or password is incorrect.');
    return ok(session(user));
  }],

  ['get', /^\/api\/auth\/me$/, ({ token }) => ok(publicUser(requireUser(token)))],

  ['get', /^\/api\/items$/, () => ok(db.items().filter((item) => !item.returned))],

  ['get', /^\/api\/items\/mine$/, ({ token }) => {
    const user = requireUser(token);
    return ok(db.items().filter((item) => item.ownerId === user.id));
  }],

  ['get', /^\/api\/items\/([^/]+)$/, ({ id }) => ok(findItem(id))],

  ['post', /^\/api\/items$/, ({ body, token }) => {
    const user = requireUser(token);
    const fields = pickItemFields(body);
    checkItem(fields);
    const item = { ...fields, id: newId('item'), ownerId: user.id, returned: false };
    db.saveItems([item, ...db.items()]);
    return ok(item, 201);
  }],

  ['patch', /^\/api\/items\/([^/]+)$/, ({ id, body, token }) => {
    const current = findOwnItem(id, requireUser(token));
    const updated = { ...current, ...pickItemFields(body) };
    if ('returned' in body) updated.returned = Boolean(body.returned);
    checkItem(updated);
    db.saveItems(db.items().map((item) => (item.id === id ? updated : item)));
    return ok(updated);
  }],

  ['delete', /^\/api\/items\/([^/]+)$/, ({ id, token }) => {
    findOwnItem(id, requireUser(token));
    db.saveItems(db.items().filter((item) => item.id !== id));
    db.saveClaims(db.claims().filter((claim) => claim.itemId !== id));
    return ok('', 204);
  }],

  ['post', /^\/api\/items\/([^/]+)\/claims$/, ({ id, body, token }) => {
    const user = requireUser(token);
    const item = findItem(id);
    if (item.ownerId === user.id) fail(403, 'You cannot claim your own item.');
    if (item.returned) fail(409, 'This item has already been returned.');
    const claims = db.claims();
    if (claims.some((c) => c.itemId === id && c.claimantId === user.id && c.status === 'pending')) {
      fail(409, 'You already have a pending claim on this item.');
    }
    const message = String(body.message ?? '').trim();
    if (!message) fail(400, 'Write a short message to the person who reported the item.');
    const claim = {
      id: newId('claim'), itemId: id, claimantId: user.id, message,
      status: 'pending', createdAt: new Date().toISOString(),
    };
    db.saveClaims([claim, ...claims]);
    return ok(expandClaim(claim), 201);
  }],

  ['get', /^\/api\/claims$/, ({ params, token }) => {
    const user = requireUser(token);
    if (!['received', 'sent'].includes(params.box)) fail(400, 'box must be "received" or "sent".');
    const claims = db.claims().map(expandClaim).filter((claim) =>
      params.box === 'sent' ? claim.claimantId === user.id : claim.item?.ownerId === user.id);
    return ok(claims);
  }],

  ['patch', /^\/api\/claims\/([^/]+)$/, ({ id, body, token }) => {
    const user = requireUser(token);
    const claims = db.claims();
    const claim = claims.find((c) => c.id === id) ?? fail(404, 'Claim not found.');
    if (findItem(claim.itemId).ownerId !== user.id) fail(403, 'Only the item owner can decide a claim.');
    if (claim.status !== 'pending') fail(409, 'This claim has already been decided.');
    if (!['approved', 'rejected'].includes(body.status)) fail(400, 'status must be "approved" or "rejected".');
    const updated = { ...claim, status: body.status };
    db.saveClaims(claims.map((c) => (c.id === id ? updated : c)));
    return ok(expandClaim(updated));
  }],
];

function handle(config) {
  // To try the error screens: localStorage.setItem('foundit_mock_fail', '1')
  if (window.localStorage.getItem('foundit_mock_fail')) fail(500, 'Something went wrong on the server');

  for (const [method, pattern, handler] of routes) {
    const match = config.url.match(pattern);
    if (match && config.method === method) {
      return handler({
        id: match[1],
        body: config.data ? JSON.parse(config.data) : {},
        params: config.params ?? {},
        token: String(config.headers.Authorization ?? '').replace('Bearer ', ''),
      });
    }
  }
  return fail(404, 'No such API route');
}

/** Axios calls this instead of using the network. */
export async function mockAdapter(config) {
  await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
  if (config.signal?.aborted) throw new CanceledError();

  try {
    return { ...handle(config), statusText: '', headers: {}, config };
  } catch (error) {
    if (!error.status) throw error; // a real bug, not a pretend server error
    const response = { status: error.status, data: error.data, statusText: '', headers: {}, config };
    throw new AxiosError(error.data.message, AxiosError.ERR_BAD_RESPONSE, config, null, response);
  }
}
