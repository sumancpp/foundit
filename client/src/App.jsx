import { Route, Routes } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import BrowsePage from './pages/BrowsePage.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ReportItem from './pages/ReportItem.jsx';
import MyItems from './pages/MyItems.jsx';
import ItemDetails from './pages/ItemDetails.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <Routes>
      {/* Every page is shown inside the navbar and footer */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<BrowsePage />} />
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

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
