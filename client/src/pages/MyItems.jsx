import { useCallback, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check, CircleCheck, Pencil, Trash2, X } from 'lucide-react';
import StatusBadge from '../components/items/StatusBadge.jsx';
import Loader from '../components/common/Loader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Button from '../components/common/Button.jsx';
import useRequest from '../hooks/useRequest.js';
import { deleteItem, getMyItems, updateItem } from '../api/items.api.js';
import { getClaims, updateClaim } from '../api/claims.api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate } from '../utils/format.js';
import { getErrorMessage } from '../utils/errorHandler.js';
import '../styles/MyItems.css';

export default function MyItems() {
  const { currentUser } = useAuth();
  const location = useLocation();
  const [message, setMessage] = useState(location.state?.message ?? '');
  const [actionError, setActionError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const {
    data: items,
    error: itemsError,
    isLoading: itemsLoading,
    reload: reloadItems,
  } = useRequest(getMyItems);

  const fetchReceivedClaims = useCallback((signal) => getClaims('received', signal), []);
  const {
    data: claims,
    error: claimsError,
    isLoading: claimsLoading,
    reload: reloadClaims,
  } = useRequest(fetchReceivedClaims);

  const fetchSentClaims = useCallback((signal) => getClaims('sent', signal), []);
  const {
    data: sentClaims,
    error: sentClaimsError,
    isLoading: sentClaimsLoading,
    reload: reloadSentClaims,
  } = useRequest(fetchSentClaims);

  const currentUserId = currentUser?.id ?? currentUser?._id;
  const myItems = (items ?? []).filter((item) => {
    const ownerId =
      item.ownerId ??
      (typeof item.owner === 'object' ? item.owner?._id ?? item.owner?.id : item.owner);
    return !ownerId || !currentUserId || String(ownerId) === String(currentUserId);
  });

  async function handleDelete(item) {
    if (!window.confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    setActionError('');
    setBusyId(item.id);
    try {
      await deleteItem(item.id);
      setMessage(`"${item.name}" was deleted.`);
      reloadItems();
      reloadClaims();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  async function handleMarkReturned(item) {
    setActionError('');
    setBusyId(item.id);
    try {
      await updateItem(item.id, { status: 'returned' });
      setMessage(`"${item.name}" marked as returned.`);
      reloadItems();
      reloadClaims();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  async function handleClaimDecision(claim, status) {
    setActionError('');
    setBusyId(claim.id);
    try {
      await updateClaim(claim.id, { status });
      setMessage(
        status === 'approved'
          ? 'Claim approved. The item has been marked as returned.'
          : 'Claim rejected.'
      );
      reloadItems();
      reloadClaims();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="container my-items">
      <h1>My items</h1>

      {message && (
        <p className="alert alert--success" role="status">
          <CircleCheck size={20} aria-hidden="true" /> {message}
        </p>
      )}

      {actionError && (
        <p className="alert alert--error" role="alert">
          {actionError}
        </p>
      )}

      <div className="my-items__claims">
        <h2>Incoming claims</h2>
        {claimsLoading ? (
          <Loader label="Loading claims…" />
        ) : claimsError ? (
          <EmptyState title="Could not load claims" message={claimsError}>
            <Button onClick={reloadClaims}>Try again</Button>
          </EmptyState>
        ) : (claims ?? []).length === 0 ? (
          <p className="my-items__claim-meta">No claims received yet.</p>
        ) : (
          <ul className="my-items__claim-list">
            {claims.map((claim) => (
              <li key={claim.id} className="my-items__claim-row">
                <div className="my-items__claim-info">
                  <div className="my-items__claim-header">
                    <strong>{claim.item?.name ?? 'Item'}</strong>
                    <span className={`badge badge--${claim.status}`}>{claim.status}</span>
                  </div>
                  <p className="my-items__claim-message">{claim.message}</p>
                  <p className="my-items__claim-meta">
                    From: {claim.claimant?.name ?? 'Campus user'}
                    {claim.status === 'approved' && claim.claimant?.email
                      ? ` (${claim.claimant.email})`
                      : ''}
                  </p>
                </div>

                {claim.status === 'pending' && (
                  <div className="my-items__claim-actions">
                    <button
                      type="button"
                      className="btn btn--navy"
                      disabled={busyId === claim.id}
                      onClick={() => handleClaimDecision(claim, 'approved')}
                    >
                      <Check size={16} aria-hidden="true" /> Approve
                    </button>
                    <button
                      type="button"
                      className="btn btn--outline"
                      disabled={busyId === claim.id}
                      onClick={() => handleClaimDecision(claim, 'rejected')}
                    >
                      <X size={16} aria-hidden="true" /> Reject
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {itemsLoading ? (
        <Loader label="Loading your items…" />
      ) : itemsError ? (
        <EmptyState title="Could not load your items" message={itemsError}>
          <Button onClick={reloadItems}>Try again</Button>
        </EmptyState>
      ) : myItems.length === 0 ? (
        <div className="empty">
          <h2>You haven't reported anything yet</h2>
          <p>Items you report will appear here, where you can edit or delete them.</p>
          <Link to="/report" className="btn btn--navy">Report an Item</Link>
        </div>
      ) : (
        <ul className="my-items__list">
          {myItems.map((item) => (
            <li key={item.id} className="my-items__row">
              <div className={`my-items__thumb media--${item.status.toLowerCase()}`}>
                <img
                  src={item.imageUrl || item.image}
                  alt={item.imageUrl ? item.name : ''}
                  style={item.imageUrl ? { objectFit: 'cover' } : undefined}
                  loading="lazy"
                />
              </div>

              <div className="my-items__info">
                <div className="my-items__title-row">
                  <Link to={`/items/${item.id}`} className="my-items__title">
                    {item.name}
                  </Link>
                  <StatusBadge status={item.status} />
                  {item.isReturned && <span className="badge">Returned</span>}
                </div>
                <p className="my-items__meta">
                  {item.location} · {formatDate(item.date)}
                </p>
              </div>

              <div className="my-items__actions">
                {!item.isReturned && (
                  <button
                    type="button"
                    className="btn btn--outline"
                    disabled={busyId === item.id}
                    onClick={() => handleMarkReturned(item)}
                  >
                    <Check size={16} aria-hidden="true" /> Mark returned
                  </button>
                )}
                <Link to={`/edit/${item.id}`} className="btn btn--outline">
                  <Pencil size={16} aria-hidden="true" /> Edit
                </Link>
                <button
                  type="button"
                  className="btn btn--danger"
                  disabled={busyId === item.id}
                  onClick={() => handleDelete(item)}
                >
                  <Trash2 size={16} aria-hidden="true" /> Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="my-items__claims" style={{ background: '#f8fafc', borderColor: 'var(--border)' }}>
        <h2>My sent claims</h2>
        {sentClaimsLoading ? (
          <Loader label="Loading your sent claims…" />
        ) : sentClaimsError ? (
          <EmptyState title="Could not load sent claims" message={sentClaimsError}>
            <Button onClick={reloadSentClaims}>Try again</Button>
          </EmptyState>
        ) : (sentClaims ?? []).length === 0 ? (
          <p className="my-items__claim-meta">You haven't claimed any items yet.</p>
        ) : (
          <ul className="my-items__claim-list">
            {sentClaims.map((claim) => {
              const ownerName = claim.item?.owner?.name ?? 'owner';
              const ownerEmail = claim.item?.owner?.email;
              let statusText = 'Waiting for owner review';
              if (claim.status === 'approved') {
                statusText = ownerEmail
                  ? `Approved by ${ownerName} — Contact: ${ownerEmail}`
                  : `Approved by ${ownerName}`;
              } else if (claim.status === 'rejected') {
                statusText = `Rejected by ${ownerName}`;
              }

              return (
                <li key={claim.id} className="my-items__claim-row" style={{ borderColor: 'var(--border)' }}>
                  <div className="my-items__claim-info">
                    <div className="my-items__claim-header">
                      {claim.item?.id ? (
                        <Link to={`/items/${claim.item.id}`} className="my-items__title">
                          {claim.item.name ?? 'Item'}
                        </Link>
                      ) : (
                        <strong>{claim.item?.name ?? 'Item'}</strong>
                      )}
                      <span className={`badge badge--${claim.status}`}>{claim.status}</span>
                    </div>
                    <p className="my-items__claim-message">{claim.message}</p>
                    <p className="my-items__claim-meta">{statusText}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
