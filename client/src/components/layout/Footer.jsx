import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import '../../styles/Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__about">
          <Logo />
          <p>Lost and found for the whole campus. Report it, search it, get it back.</p>
        </div>

        <nav aria-label="Items">
          <h2>Items</h2>
          <Link to="/">Browse</Link>
          <Link to="/report">Report an Item</Link>
          <Link to="/my-items">My Items</Link>
        </nav>

        <nav aria-label="Account">
          <h2>Account</h2>
          <Link to="/login">Sign In</Link>
          <Link to="/register">Create Account</Link>
        </nav>
      </div>
    </footer>
  );
}
