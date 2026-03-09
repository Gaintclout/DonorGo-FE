import { useState } from 'react';
import { motion } from 'framer-motion';
import { Droplet, Phone, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../../service/loginEndpoint';
import { loginSchema } from '../../utils/validations';
import { useAuth } from '../../context/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { setTxPaymentToken, setAccessToken } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [formData, setFormData] = useState({
    mobileNumber: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Validate form data using Zod schema
      const validationResult = loginSchema.safeParse(formData);
      
      if (!validationResult.success) {
        const errors = validationResult.error.errors;
        const errorMessages = errors.map(err => err.message).join(', ');
        setError(errorMessages);
        setLoading(false);
        return;
      }

      // Call login API
      const response = await loginUser(formData.mobileNumber, formData.password);
      
      // Handle successful login based on user payment status
      if (response.status === 'PAYMENT_REQUIRED' && response.txPaymentToken) {
        // UNPAID user flow
        setTxPaymentToken(response.txPaymentToken);
        console.log('Login successful. TX_PAYMENT token received:', {
          tokenType: response.tokenType,
          expiresInMinutes: response.expiresInMinutes,
          nextAction: response.nextAction,
        });
        // Redirect to payment page
        navigate('/payment');
      } else if (response.status === 'SUCCESS' && response.accessToken) {
        // PAID user flow
        setAccessToken(response.accessToken);
        // Refresh token is set as HttpOnly cookie by backend
        console.log('Login successful. ACCESS token received:', {
          tokenType: response.tokenType,
          expiresInMinutes: response.accessTokenExpiresInMinutes,
          nextAction: response.nextAction,
        });
        // Redirect to dashboard
        navigate('/dashboard');
      } else {
        throw new Error('Unexpected login response format');
      }
      
      setLoading(false);
    } catch (err) {
      setLoading(false);
      
      // Handle different error status codes
      if (err.status === 401) {
        setError('Invalid mobile number or password');
      } else if (err.status === 403) {
        // Show specific message from API (inactive vs blocked)
        setError(err.message || 'Your account is inactive or blocked. Please contact support.');
      } else if (err.status === 429) {
        setError('Too many failed login attempts. Account blocked for 1 hour.');
      } else if (err.status === 400) {
        // Validation errors from API
        setError(err.message || 'Validation failed. Please check your input.');
      } else if (err.status === 503) {
        setError('Database connection failed. Please try again later.');
      } else if (err.status === 500) {
        setError('An unexpected error occurred');
      } else {
        // Network errors or other errors
        setError(err.message || 'Login failed. Please try again.');
      }
      
      console.error('Login error:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-red-50 flex items-center justify-center py-6 sm:py-8 md:py-12 px-3 sm:px-4 md:px-6 lg:px-8">
      <div className="w-full max-w-md mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6 sm:mb-8"
        >
          <div className="flex items-center justify-center gap-2 mb-3 sm:mb-4">
            <Droplet className="h-8 w-8 sm:h-10 sm:w-10 text-red-600" fill="currentColor" />
            <span className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">DonorGO</span>
          </div>
          <p className="text-sm sm:text-base text-gray-600">Welcome back! Sign in to continue</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-lg sm:rounded-xl shadow-lg border border-gray-100 p-4 sm:p-6 md:p-8 lg:p-10"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mobile Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="tel"
                  required
                  value={formData.mobileNumber}
                  onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                  placeholder="Enter your mobile number"
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                  maxLength="10"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input type="checkbox" className="rounded border-gray-300 text-red-600 focus:ring-red-500" />
                <span className="ml-2 text-sm text-gray-600">Remember me</span>
              </label>
              <a href="#" className="text-sm text-red-600 hover:text-red-700">
                Forgot password?
              </a>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: loading ? 1 : 1.02 }}
              whileTap={{ scale: loading ? 1 : 0.98 }}
              className="w-full py-2.5 sm:py-3 md:py-3.5 bg-red-600 text-white rounded-lg text-sm sm:text-base font-semibold hover:bg-red-700 transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </motion.button>
          </form>

          <div className="my-6 flex items-center">
            <div className="flex-1 border-t border-gray-300"></div>
            <span className="px-4 text-sm text-gray-500">or</span>
            <div className="flex-1 border-t border-gray-300"></div>
          </div>

          <p className="text-center text-sm text-gray-600">
            Don't have an account?{' '}
            <button
              type="button"
              onClick={() => navigate('/auth?mode=register')}
              className="text-red-600 hover:text-red-700 font-semibold"
            >
              Register here
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
