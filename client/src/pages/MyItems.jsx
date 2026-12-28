import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CircleCheck, Pencil, Trash2 } from 'lucide-react';
import ItemGrid from '../components/items/ItemGrid.jsx';
import useItems from '../hooks/useItems.js';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/MyItems.css';

export default function MyItems() {
  const { currentUser } = useAuth();
  const { items, deleteItem } = useItems();
  const location = useLocation();
  // A success message can be passed in by the page that sent the user here.
  const [message, setMessage] = useState(location.state?.message ?? '');

  const myItems = items.filter((item) => item.ownerId === currentUser.id);

  function handleDelete(item) {
    if (!window.confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    setMessage(deleteItem(item.id) ? `"${item.name}" was deleted.` : 'Could not delete the item.');
  }

  return (
    <section className="container my-items">
      <h1>My items</h1>

      {message && (
        <p className="alert alert--success" role="status">
          <CircleCheck size={20} aria-hidden="true" /> {message}
        </p>
      )}

      {myItems.length === 0 ? (
        <div className="empty">
          <h2>You haven't reported anything yet</h2>
          <p>Items you report will appear here, where you can edit or delete them.</p>
          <Link to="/report" className="btn btn--navy">Report an Item</Link>
        </div>
      ) : (
        <ItemGrid
          items={myItems}
          renderActions={(item) => (
            <div className="my-items__actions">
              <Link to={`/edit/${item.id}`} className="btn btn--outline">
                <Pencil size={16} aria-hidden="true" /> Edit
              </Link>
              <button type="button" className="btn btn--danger" onClick={() => handleDelete(item)}>
                <Trash2 size={16} aria-hidden="true" /> Delete
              </button>
            </div>
          )}
        />
      )}
    </section>
  );
}
