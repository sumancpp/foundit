
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Copy,
  Mail,
  MapPin,
  Pencil,
  Tag,
  Send
} from 'lucide-react';

import StatusBadge from '../components/items/StatusBadge.jsx';
import useItems from '../hooks/useItems.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate } from '../utils/format.js';
import { createClaim } from '../api/claims.api.js';

import '../styles/ItemDetails.css';

export default function ItemDetails() {
  const { id } = useParams();
  const { items } = useItems();
  const { currentUser } = useAuth();

  const [copyMessage, setCopyMessage] = useState('');
  const [showMessage, setShowMessage] = useState(false);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState('');

  const item = items.find((entry) => entry.id === id);

  if (!item) {
    return (
      <section className="container empty">
        <h1>Item not found</h1>
        <p>It may have been deleted.</p>
        <Link to="/" className="btn btn--navy">
          Back to all items
        </Link>
      </section>
    );
  }

  const isOwner = currentUser !== null && item.ownerId === currentUser.id;
  const isFound = item.status === 'Found';

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(item.contactEmail);
      setCopyMessage('Email copied.');
    } catch {
      setCopyMessage('Could not copy email.');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!message.trim()) {
      setFeedback('Please enter a message.');
      return;
    }

    try {
      setSending(true);
      setFeedback('');

      await createClaim(item.id, {
        message: message.trim()
      });

      setFeedback('Your message has been submitted successfully!');
      setMessage('');
      setShowMessage(false);

    } catch (error) {
      setFeedback(
        error.response?.data?.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="container details">

      <Link to="/" className="details__back">
        <ArrowLeft size={18} aria-hidden="true" />
        Back to all items
      </Link>

      <div className="details__layout">

        <div className={`details__media media--${item.status.toLowerCase()}`}>
          <img src={item.image} alt={item.name} />
        </div>

        <div>
          <StatusBadge status={item.status} />

          <h1>{item.name}</h1>

          <p className="details__description">
            {item.description}
          </p>

          <dl className="details__facts">
            <div>
              <dt><Tag size={16} /> Category</dt>
              <dd>{item.category}</dd>
            </div>

            <div>
              <dt><MapPin size={16} /> Location</dt>
              <dd>{item.location}</dd>
            </div>

            <div>
              <dt><CalendarDays size={16} /> Date reported</dt>
              <dd>{formatDate(item.date)}</dd>
            </div>

            <div>
              <dt><Mail size={16} /> Contact</dt>
              <dd>{item.contactEmail}</dd>
            </div>
          </dl>

          <div className="details__actions">

            {isOwner ? (
              <Link to={`/edit/${item.id}`} className="btn btn--navy">
                <Pencil size={18} />
                Edit your listing
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn--navy"
                  onClick={() => {
                    setShowMessage(!showMessage);
                    setFeedback('');
                  }}
                >
                  <Mail size={18} />
                  {isFound ? 'Claim this item' : 'I found this'}
                </button>

                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={copyEmail}
                >
                  <Copy size={18} />
                  Copy email
                </button>
              </>
            )}

          </div>

          <p role="status" className="details__copied">
            {copyMessage}
          </p>

          {showMessage && !isOwner && (
            <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>

              <h3>Send a message to the owner</h3>

              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message here..."
                rows={5}
                required
                maxLength={1000}
                style={{
                  width: '100%',
                  padding: '12px',
                  marginTop: '10px',
                  border: '1px solid #ccc',
                  borderRadius: '8px',
                  resize: 'vertical',
                  fontSize: '15px',
                  fontFamily: 'inherit'
                }}
              />

              <button
                type="submit"
                className="btn btn--navy"
                disabled={sending}
                style={{ marginTop: '12px' }}
              >
                <Send size={18} />
                {sending ? 'Sending...' : 'Submit Message'}
              </button>

            </form>
          )}

          {feedback && (
            <p role="status" style={{ marginTop: '15px' }}>
              {feedback}
            </p>
          )}

        </div>
      </div>
    </section>
  );
}
