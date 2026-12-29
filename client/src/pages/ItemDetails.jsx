import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Copy, Mail, MapPin, Pencil, Tag } from 'lucide-react';
import StatusBadge from '../components/items/StatusBadge.jsx';
import Loader from '../components/common/Loader.jsx';
import useRequest from '../hooks/useRequest.js';
import { getItem } from '../api/items.api.js';
import { createClaim } from '../api/claims.api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate } from '../utils/format.js';
import { getErrorMessage } from '../utils/errorHandler.js';
import '../styles/ItemDetails.css';

export default function ItemDetails() {
  const { id } = useParams();
  const fetchItem = useCallback((signal) => getItem(id, signal), [id]);
  const { data: item, error, isLoading } = useRequest(fetchItem);
  const { currentUser } = useAuth();
  const [copyMessage, setCopyMessage] = useState('');
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [claimMessage, setClaimMessage] = useState('');
  const [claimError, setClaimError] = useState('');
  const [claimSuccess, setClaimSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isLoading) {
    return (
      <section className="container details">
        <Loader label="Loading item…" />
      </section>
    );
  }

  if (error || !item) {
    return (
      <section className="container empty">
        <h1>Item not found</h1>
        <p>{error || 'It may have been deleted.'}</p>
        <Link to="/" className="btn btn--navy">Back to all items</Link>
      </section>
    );
  }

  const isOwner = currentUser !== null && item.ownerId === currentUser.id;
  const isFound = item.status === 'Found';
  const subject = encodeURIComponent(`FoundIt: ${item.name}`);
  const body = encodeURIComponent(
    isFound
      ? `Hi, I think the "${item.name}" found at ${item.location} is mine.`
      : `Hi, I may have found your "${item.name}".`,
  );

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(item.contactEmail);
      setCopyMessage('Email copied.');
    } catch {
      setCopyMessage('Could not copy. Select the email above and copy it.');
    }
  }

  async function handleClaimSubmit(event) {
    event.preventDefault();
    const trimmed = claimMessage.trim();
    if (trimmed.length < 10) {
      setClaimError('Write at least 10 characters');
      return;
    }

    setIsSubmitting(true);
    setClaimError('');
    try {
      await createClaim(item.id, { message: trimmed });
      setClaimSuccess('Claim submitted! The owner will review it.');
      setShowClaimForm(false);
      setClaimMessage('');
    } catch (err) {
      setClaimError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="container details">
      <Link to="/" className="details__back">
        <ArrowLeft size={18} aria-hidden="true" /> Back to all items
      </Link>

      <div className="details__layout">
        <div className={`details__media media--${item.status.toLowerCase()}`}>
          <img
            src={item.imageUrl || item.image}
            alt={item.name}
            style={item.imageUrl ? { objectFit: 'cover' } : undefined}
          />
        </div>

        <div>
          <StatusBadge status={item.status} />
          <h1>{item.name}</h1>
          <p className="details__description">{item.description}</p>

          <dl className="details__facts">
            <div><dt><Tag size={16} /> Category</dt><dd>{item.category}</dd></div>
            <div><dt><MapPin size={16} /> Location</dt><dd>{item.location}</dd></div>
            <div><dt><CalendarDays size={16} /> Date reported</dt><dd>{formatDate(item.date)}</dd></div>
            <div><dt><Mail size={16} /> Contact</dt><dd>{item.contactEmail || item.owner?.name || 'Campus Lost & Found'}</dd></div>
          </dl>

          <div className="details__actions">
            {isOwner ? (
              <Link to={`/edit/${item.id}`} className="btn btn--navy">
                <Pencil size={18} aria-hidden="true" /> Edit your listing
              </Link>
            ) : !currentUser ? (
              <Link to="/login" className="btn btn--navy">
                Sign in to claim this item
              </Link>
            ) : !showClaimForm && !claimSuccess ? (
              <>
                <button
                  type="button"
                  className="btn btn--navy"
                  onClick={() => {
                    setShowClaimForm(true);
                    setClaimError('');
                  }}
                >
                  Claim this item
                </button>
                {item.contactEmail && (
                  <button type="button" className="btn btn--outline" onClick={copyEmail}>
                    <Copy size={18} aria-hidden="true" /> Copy email
                  </button>
                )}
              </>
            ) : null}
          </div>

          {showClaimForm && (
            <form onSubmit={handleClaimSubmit} style={{ marginTop: '16px', display: 'grid', gap: '10px' }}>
              <label htmlFor="claim-note" style={{ fontWeight: 600 }}>
                Why is this yours?
              </label>
              <textarea
                id="claim-note"
                rows={3}
                value={claimMessage}
                onChange={(e) => setClaimMessage(e.target.value)}
                placeholder="Describe a distinguishing detail (at least 10 characters)..."
                required
                minLength={10}
                maxLength={500}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border)' }}
              />
              {claimError && <p role="alert" style={{ color: '#b91c1c', margin: 0 }}>{claimError}</p>}
              <div className="details__actions">
                <button type="submit" className="btn btn--navy" disabled={isSubmitting}>
                  {isSubmitting ? 'Submitting…' : 'Submit claim'}
                </button>
                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={() => {
                    setShowClaimForm(false);
                    setClaimError('');
                  }}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {claimSuccess && (
            <p role="status" style={{ marginTop: '12px', fontWeight: 600, color: '#15803d' }}>
              {claimSuccess}
            </p>
          )}
          <p role="status" className="details__copied">{copyMessage}</p>
        </div>
      </div>
    </section>
  );
}
