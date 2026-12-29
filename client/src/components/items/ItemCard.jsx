import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';
import { formatDate } from '../../utils/format.js';
import '../../styles/ItemCard.css';

export default function ItemCard({ item }) {
  return (
    <Link to={`/items/${item.id}`} className="card">
      <div className={`card__media media--${item.status.toLowerCase()}`}>
        <img src={item.imageUrl || item.image} alt={item.imageUrl ? item.name : ''} loading="lazy" />
        <StatusBadge status={item.status} />
      </div>
      <h3 className="card__title">{item.name}</h3>
      <p className="card__meta">{item.location}</p>
      <p className="card__meta">{formatDate(item.date)}</p>
    </Link>
  );
}
