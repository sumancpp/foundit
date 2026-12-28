import { Link } from 'react-router-dom';
import { Tag } from 'lucide-react';

export default function Logo() {
  return (
    <Link to="/" className="logo">
      <Tag className="logo__icon" size={24} aria-hidden="true" />
      FoundIt
    </Link>
  );
}
