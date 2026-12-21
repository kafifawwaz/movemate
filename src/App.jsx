import { useEffect } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import { useApp } from './context/AppContext';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import MarketplacePage from './pages/MarketplacePage';
import MovePage from './pages/MovePage';
import SellPage from './pages/SellPage';
import TrackingPage from './pages/TrackingPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

// Semua rute selain /auth wajib login
function ProtectedLayout() {
  const { isAuthenticated } = useApp();
  const location = useLocation();

  if (!isAuthenticated) return <Navigate to="/auth" replace />;

  return (
    <>
      <Navbar />
      {/* key berubah tiap pindah rute → div dibuat ulang → animasi fade-in diputar lagi.
          Hanya opacity (tanpa transform) agar modal `fixed` tidak ikut terkurung. */}
      <div key={location.pathname} className="animate-fadeIn">
        <Outlet />
      </div>
    </>
  );
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/auth" element={<AuthPage />} />

        <Route element={<ProtectedLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/move" element={<MovePage />} />
          <Route path="/tracking" element={<TrackingPage />} />
          <Route path="/sell" element={<SellPage />} />
          <Route path="/marketplace" element={<MarketplacePage />} />
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>

      <Toast />
    </>
  );
}