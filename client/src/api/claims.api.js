import client from './client.js';

const normalizeClaim = (claim) =>
  claim
    ? {
        ...claim,
        id: claim.id ?? claim._id,
        item:
          claim.item && typeof claim.item === 'object'
            ? {
                ...claim.item,
                id: claim.item.id ?? claim.item._id,
                name: claim.item.name ?? claim.item.title,
              }
            : claim.item,
        claimant:
          claim.claimant && typeof claim.claimant === 'object'
            ? {
                ...claim.claimant,
                id: claim.claimant.id ?? claim.claimant._id,
              }
            : claim.claimant,
      }
    : claim;

export const createClaim = (itemId, claim) =>
  client
    .post(`/api/items/${itemId}/claims`, claim)
    .then((res) => normalizeClaim(res.data.claim ?? res.data));

/** box is "received" or "sent". */
export const getClaims = (box, signal) =>
  client
    .get('/api/claims', { params: { box }, signal })
    .then((res) => (res.data.claims ?? res.data).map(normalizeClaim));

export const updateClaim = (id, changes) =>
  client
    .patch(`/api/claims/${id}`, changes)
    .then((res) => normalizeClaim(res.data.claim ?? res.data));
