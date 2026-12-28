import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ReportItem from './pages/ReportItem.jsx';
import MyItems from './pages/MyItems.jsx';
import ItemDetails from './pages/ItemDetails.jsx';

export default function App() {
  const { pathname } = useLocation();

  // A single-page app keeps the scroll position between pages, so reset it.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="app">
      <Navbar />
      <main className="app__main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/items/:id" element={<ItemDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* These pages need a signed-in user */}
          <Route element={<ProtectedRoute />}>
            {/* The "key" gives each form a fresh state when switching between them */}
            <Route path="/report" element={<ReportItem key="new" />} />
            <Route path="/edit/:id" element={<ReportItem key="edit" />} />
            <Route path="/my-items" element={<MyItems />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
