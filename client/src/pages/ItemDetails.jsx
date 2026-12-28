import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Copy, Mail, MapPin, Pencil, Tag } from 'lucide-react';
import StatusBadge from '../components/items/StatusBadge.jsx';
import useItems from '../hooks/useItems.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate } from '../utils/format.js';
import '../styles/ItemDetails.css';

export default function ItemDetails() {
  const { id } = useParams();
  const { items } = useItems();
  const { currentUser } = useAuth();
  const [copyMessage, setCopyMessage] = useState('');
  const item = items.find((entry) => entry.id === id);

  if (!item) {
    return (
      <section className="container empty">
        <h1>Item not found</h1>
        <p>It may have been deleted.</p>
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

  return (
    <section className="container details">
      <Link to="/" className="details__back">
        <ArrowLeft size={18} aria-hidden="true" /> Back to all items
      </Link>

      <div className="details__layout">
        <div className={`details__media media--${item.status.toLowerCase()}`}>
          <img src={item.image} alt={item.name} />
        </div>

        <div>
          <StatusBadge status={item.status} />
          <h1>{item.name}</h1>
          <p className="details__description">{item.description}</p>

          <dl className="details__facts">
            <div><dt><Tag size={16} /> Category</dt><dd>{item.category}</dd></div>
            <div><dt><MapPin size={16} /> Location</dt><dd>{item.location}</dd></div>
            <div><dt><CalendarDays size={16} /> Date reported</dt><dd>{formatDate(item.date)}</dd></div>
            <div><dt><Mail size={16} /> Contact</dt><dd>{item.contactEmail}</dd></div>
          </dl>

          <div className="details__actions">
            {isOwner ? (
              <Link to={`/edit/${item.id}`} className="btn btn--navy">
                <Pencil size={18} aria-hidden="true" /> Edit your listing
              </Link>
            ) : (
              <>
                {/* mailto: opens the visitor's own email app */}
                <a className="btn btn--navy" href={`mailto:${item.contactEmail}?subject=${subject}&body=${body}`}>
                  <Mail size={18} aria-hidden="true" />
                  {isFound ? 'Claim this item' : 'I found this'}
                </a>
                <button type="button" className="btn btn--outline" onClick={copyEmail}>
                  <Copy size={18} aria-hidden="true" /> Copy email
                </button>
              </>
            )}
          </div>
          <p role="status" className="details__copied">{copyMessage}</p>
        </div>
      </div>
    </section>
  );
}
