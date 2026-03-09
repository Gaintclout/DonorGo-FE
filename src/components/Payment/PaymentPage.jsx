import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Droplet, CreditCard, Loader2, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { initiatePayment, verifyPayment } from '../../service/paymentEndpoint';
import { postPaymentLogin } from '../../service/authEndpoint';

const PaymentPage = () => {
  const navigate = useNavigate();
  const { txPaymentToken, clearToken, setAccessToken } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [paymentAmount] = useState(1); // ₹1 as per backend configuration

  // Redirect to login if no token
  useEffect(() => {
    if (!txPaymentToken) {
      navigate('/auth');
    }
  }, [txPaymentToken, navigate]);

  const handlePayment = async () => {
    if (!txPaymentToken) {
      setError('Payment token not found. Please login again.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      // Step 1: Initiate payment order
      const orderResponse = await initiatePayment(txPaymentToken, paymentAmount);

      if (!orderResponse.orderId || !orderResponse.key) {
        throw new Error('Invalid response from payment server');
      }

      // Step 2: Open Razorpay Checkout
      const options = {
        key: orderResponse.key,
        amount: orderResponse.amount * 100, // Convert to paise
        currency: orderResponse.currency || 'INR',
        name: 'DonarGo',
        description: 'DonarGo Subscription',
        order_id: orderResponse.orderId,
        method: {
          upi: true,
          card: false,
          netbanking: false,
          wallet: false,
        },
        // Remove upi.flow to show both QR code and UPI intent options
        // upi: { flow: 'intent' } - This restricts to intent only, removing it shows QR code too
        handler: async function (razorpayResponse) {
          // Step 3: Verify payment
          setLoading(true);
          setError(null);

          try {
            const verifyResponse = await verifyPayment(txPaymentToken, {
              razorpayPaymentId: razorpayResponse.razorpay_payment_id,
              razorpayOrderId: razorpayResponse.razorpay_order_id,
              razorpaySignature: razorpayResponse.razorpay_signature,
            });

            if (verifyResponse.status === 'PAYMENT_SUCCESS') {
              // Check if tokens are returned directly in verification response (new approach)
              if (verifyResponse.accessToken) {
                // New approach: Tokens returned directly from payment verification
                setAccessToken(verifyResponse.accessToken);
                // Refresh token is automatically set as HttpOnly cookie by backend
                
                // Clear payment token
                clearToken();
                
                // Redirect immediately to dashboard (no delay)
                navigate('/dashboard', { replace: true });
              } else {
                // Legacy approach: Call post-payment login (public endpoint, no auth required)
                try {
                  const loginResponse = await postPaymentLogin(
                    razorpayResponse.razorpay_payment_id,
                    razorpayResponse.razorpay_order_id
                  );

                  // Store access token
                  setAccessToken(loginResponse.accessToken);
                  // Refresh token is automatically set as HttpOnly cookie by backend

                  // Clear payment token
                  clearToken();

                  // Redirect immediately to dashboard (no delay)
                  navigate('/dashboard', { replace: true });
                } catch (loginError) {
                  setLoading(false);
                  if (loginError.status === 400) {
                    setError(loginError.message || 'Failed to complete login after payment. Please login manually.');
                    // Still clear payment token
                    clearToken();
                    setTimeout(() => navigate('/auth', { replace: true }), 2000);
                  } else {
                    setError(loginError.message || 'Payment successful but login failed. Please login manually.');
                    clearToken();
                    setTimeout(() => navigate('/auth', { replace: true }), 2000);
                  }
                }
              }
            } else {
              throw new Error('Payment verification failed');
            }
          } catch (verifyError) {
            setLoading(false);
            if (verifyError.status === 401 || verifyError.status === 403) {
              setError('Payment token expired. Please login again.');
              clearToken();
              setTimeout(() => navigate('/auth'), 2000);
            } else if (verifyError.status === 400) {
              setError(verifyError.message || 'Payment verification failed. Please try again.');
            } else {
              setError(verifyError.message || 'Payment verification failed. Please contact support.');
            }
          }
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
            setError('Payment was cancelled. You can try again.');
          },
        },
        prefill: {
          contact: '',
          email: '',
        },
        theme: {
          color: '#DC2626', // Red color matching DonarGo theme
        },
      };

      // Check if Razorpay is loaded
      if (typeof window.Razorpay === 'undefined') {
        throw new Error('Razorpay SDK not loaded. Please refresh the page.');
      }

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', function (response) {
        setLoading(false);
        setError(`Payment failed: ${response.error.description || 'Unknown error'}`);
      });

      razorpay.open();
      setLoading(false);
    } catch (err) {
      setLoading(false);
      
      // Handle different error status codes
      if (err.status === 401 || err.status === 403) {
        setError('Payment token expired or invalid. Please login again.');
        clearToken();
        setTimeout(() => navigate('/auth'), 2000);
      } else if (err.status === 400) {
        setError(err.message || 'Invalid payment request. Please check the amount.');
      } else if (err.status === 404) {
        setError('User not found. Please login again.');
        clearToken();
        setTimeout(() => navigate('/auth'), 2000);
      } else {
        setError(err.message || 'Failed to initiate payment. Please try again.');
      }
      
      console.error('Payment initiation error:', err);
    }
  };

  if (!txPaymentToken) {
    return null; // Will redirect in useEffect
  }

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
            <span className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">DonarGO</span>
          </div>
          <p className="text-sm sm:text-base text-gray-600">Complete your subscription payment</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-lg sm:rounded-xl shadow-lg border border-gray-100 p-4 sm:p-6 md:p-8 lg:p-10"
        >
          {success ? (
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <CheckCircle2 className="h-16 w-16 text-green-500" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Payment Successful!</h2>
              <p className="text-gray-600">Your subscription has been activated. Redirecting to dashboard...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm flex items-start gap-2"
                >
                  <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </motion.div>
              )}

              <div className="text-center space-y-4">
                <div className="flex justify-center">
                  <div className="bg-red-50 rounded-full p-4">
                    <CreditCard className="h-12 w-12 text-red-600" />
                  </div>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">DonarGO Subscription</h2>
                  <p className="text-gray-600">Complete your payment to access all features</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700 font-medium">Amount</span>
                    <span className="text-2xl font-bold text-gray-900">₹{paymentAmount}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <motion.button
                  onClick={handlePayment}
                  disabled={loading}
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: loading ? 1 : 0.98 }}
                  className="w-full py-3 bg-red-600 text-white rounded-lg text-base font-semibold hover:bg-red-700 transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-5 w-5" />
                      Pay Now
                    </>
                  )}
                </motion.button>

                <p className="text-xs text-center text-gray-500">
                  Secure payment powered by Razorpay. UPI payments only.
                </p>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default PaymentPage;
