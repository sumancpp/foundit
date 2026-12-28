import client from './client.js';

export const createClaim = (itemId, claim) =>
  client.post(`/api/items/${itemId}/claims`, claim).then((res) => res.data);

/** box is "received" or "sent". */
export const getClaims = (box, signal) =>
  client.get('/api/claims', { params: { box }, signal }).then((res) => res.data);

export const updateClaim = (id, changes) => client.patch(`/api/claims/${id}`, changes).then((res) => res.data);
