import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Droplet, CheckCircle2, Home, Users, LogOut, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { logout } from '../../service/authEndpoint';
import DonorSearchMap from '../DonorSearch/DonorSearchMap';

const DashboardPage = () => {
  const navigate = useNavigate();
  const { accessToken, isAuthenticated, clearAllTokens } = useAuth();
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [showDonorSearch, setShowDonorSearch] = useState(false);

  // Redirect to login if not authenticated
  // Add a small delay to allow token to be set from payment flow
  useEffect(() => {
    const checkAuth = setTimeout(() => {
      if (!isAuthenticated && !accessToken) {
        navigate('/auth', { replace: true });
      }
    }, 100); // Small delay to allow state updates from payment flow

    return () => clearTimeout(checkAuth);
  }, [isAuthenticated, accessToken, navigate]);

  const handleLogout = async () => {
    if (!accessToken) {
      // If no access token, just clear tokens and redirect
      clearAllTokens();
      navigate('/auth');
      return;
    }

    setLogoutLoading(true);
    try {
      await logout(accessToken, true);
      clearAllTokens();
      navigate('/auth');
    } catch (error) {
      // Even if logout API fails, clear tokens locally and redirect
      console.error('Logout error:', error);
      clearAllTokens();
      navigate('/auth');
    } finally {
      setLogoutLoading(false);
    }
  };

  // Don't render if not authenticated (will redirect)
  if (!isAuthenticated && !accessToken) {
    return null;
  }

  // Show donor search view
  if (showDonorSearch) {
    return <DonorSearchMap onBack={() => setShowDonorSearch(false)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-red-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8 sm:mb-12"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <Droplet className="h-10 w-10 sm:h-12 sm:w-12 text-red-600" fill="currentColor" />
            <span className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900">DonarGO</span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            Welcome to Your Dashboard
          </h1>
          <p className="text-sm sm:text-base text-gray-600">
            Your subscription is active. Start connecting with donors and seekers.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-lg sm:rounded-xl shadow-lg border border-gray-100 p-6 sm:p-8 md:p-10 mb-6"
        >
          <div className="flex items-center justify-center mb-6">
            <div className="bg-green-50 rounded-full p-4">
              <CheckCircle2 className="h-12 w-12 text-green-500" />
            </div>
          </div>
          <div className="text-center space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
              Payment Successful!
            </h2>
            <p className="text-gray-600">
              Your DonarGO subscription has been activated successfully.
            </p>
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 mt-6">
              <p className="text-sm text-gray-600 mb-2">Subscription Status</p>
              <p className="text-lg font-semibold text-green-600">Active</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6"
        >
          <motion.button
            onClick={() => navigate('/')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow flex items-center gap-4"
          >
            <div className="bg-red-50 rounded-full p-3">
              <Home className="h-6 w-6 text-red-600" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-gray-900">Go to Home</h3>
              <p className="text-sm text-gray-600">Return to landing page</p>
            </div>
          </motion.button>

          <motion.button
            onClick={() => setShowDonorSearch(true)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow flex items-center gap-4"
          >
            <div className="bg-red-50 rounded-full p-3">
              <Users className="h-6 w-6 text-red-600" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-gray-900">Find Donors</h3>
              <p className="text-sm text-gray-600">Search nearby donors on map</p>
            </div>
          </motion.button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8 text-center space-y-4"
        >
          <p className="text-sm text-gray-500">
            More features coming soon. Stay tuned!
          </p>
          
          <motion.button
            onClick={handleLogout}
            disabled={logoutLoading}
            whileHover={{ scale: logoutLoading ? 1 : 1.02 }}
            whileTap={{ scale: logoutLoading ? 1 : 0.98 }}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {logoutLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Logging out...
              </>
            ) : (
              <>
                <LogOut className="h-4 w-4" />
                Logout
              </>
            )}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

export default DashboardPage;
