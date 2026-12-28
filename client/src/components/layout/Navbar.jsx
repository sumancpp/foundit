import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from './Logo.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import '../../styles/Navbar.css';

export default function Navbar() {
  const { currentUser, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false); // mobile menu
  const navigate = useNavigate();
  const closeMenu = () => setIsOpen(false);

  function handleSignOut() {
    closeMenu();
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Logo />

        <button
          type="button"
          className="navbar__toggle"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-label="Toggle menu"
        >
          {isOpen ? <X /> : <Menu />}
        </button>

        {/* NavLink adds the "active" class to the link for the current page */}
        <nav className={`navbar__links ${isOpen ? 'navbar__links--open' : ''}`}>
          <NavLink to="/" end className="navbar__link" onClick={closeMenu}>Browse</NavLink>
          <NavLink to="/my-items" className="navbar__link" onClick={closeMenu}>My Items</NavLink>
          <NavLink to="/report" className="btn btn--yellow" onClick={closeMenu}>Report an Item</NavLink>
          {currentUser ? (
            <button type="button" className="navbar__link navbar__link--muted" onClick={handleSignOut}>
              Sign Out
            </button>
          ) : (
            <NavLink to="/login" className="navbar__link navbar__link--muted" onClick={closeMenu}>
              Sign In
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
