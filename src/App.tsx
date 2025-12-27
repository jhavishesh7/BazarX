import { useAuth } from './contexts/AuthContext';
import LandingPage from './components/landing/LandingPage';
import AuthPage from './components/auth/AuthPage';
import AdminDashboard from './components/dashboards/AdminDashboard';
import VendorDashboard from './components/dashboards/VendorDashboard';
import BuyerDashboard from './components/dashboards/BuyerDashboard';
import { useState, useEffect } from 'react';

function App() {
  const { user, profile, loading } = useAuth();
  const [showAuth, setShowAuth] = useState(false);

  // Check if user is trying to access auth page
  useEffect(() => {
    const path = window.location.pathname;
    if (path === '/auth' || path === '/signin' || path === '/signup') {
      setShowAuth(true);
    }
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    if (showAuth) {
      return <AuthPage />;
    }
    return <LandingPage />;
  }

  if (profile.role === 'admin') {
    return <AdminDashboard />;
  }

  if (profile.role === 'vendor') {
    return <VendorDashboard />;
  }

  if (profile.role === 'buyer') {
    return <BuyerDashboard />;
  }

  return null;
}

export default App;
