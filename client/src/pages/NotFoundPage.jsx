import { Link } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState.jsx';

export default function NotFoundPage() {
  return (
    <section className="container">
      <EmptyState headingLevel="h1" title="Page not found" message="There is nothing at this address.">
        <Link to="/" className="btn btn--navy">Back to all items</Link>
      </EmptyState>
    </section>
  );
}
