import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';

/** The frame around every page. <Outlet /> is where the current page appears. */
export default function MainLayout() {
  const { pathname } = useLocation();

  // A single-page app keeps the scroll position between pages, so reset it.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="app">
      <Navbar />
      <main className="app__main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
