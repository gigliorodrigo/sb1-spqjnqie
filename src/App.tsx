import { useEffect, useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { LandingPage } from './pages/LandingPage';
import { AdminLogin } from './pages/AdminLogin';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { RestaurantePage } from './pages/RestaurantePage';
import { ResetPassword } from './pages/ResetPassword';

function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handleLocationChange);

    const originalPushState = window.history.pushState;
    window.history.pushState = function(...args) {
      originalPushState.apply(window.history, args);
      handleLocationChange();
    };

    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.history.pushState = originalPushState;
    };
  }, []);

  const renderPage = () => {
    if (currentPath === '/' || currentPath === '') {
      return <LandingPage />;
    }

    if (currentPath === '/admin') {
      return <AdminLogin />;
    }

    if (currentPath === '/reset-password') {
      return <ResetPassword />;
    }

    if (currentPath.startsWith('/admin/')) {
      return <AdminDashboard />;
    }

    const slug = currentPath.substring(1);
    return <RestaurantePage slug={slug} />;
  };

  return (
    <AuthProvider>
      {renderPage()}
    </AuthProvider>
  );
}

export default App;
