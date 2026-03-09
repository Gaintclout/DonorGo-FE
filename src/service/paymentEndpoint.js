import api from '../api/axios';

/**
 * Initiate a payment order with Razorpay
 * @param {string} token - TX_PAYMENT token
 * @param {number} amount - Payment amount in rupees (default: 1)
 * @returns {Promise} API response with order details
 */
export const initiatePayment = async (token, amount = 1) => {
  try {
    const response = await api.post(
      '/payment/initiate',
      { amount },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    // Handle different error types
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      // Create error with appropriate message
      const errorMessage = data?.message || 'Failed to initiate payment';
      
      // Re-throw with response data for easier error handling
      const apiError = new Error(errorMessage);
      apiError.response = error.response;
      apiError.status = status;
      throw apiError;
    } else if (error.request) {
      // Request was made but no response received
      throw new Error('Network error. Please check your connection and try again.');
    } else {
      // Something else happened
      throw new Error(error.message || 'An unexpected error occurred');
    }
  }
};

/**
 * Verify a completed payment with Razorpay
 * @param {string} token - TX_PAYMENT token
 * @param {Object} paymentData - Payment data from Razorpay
 * @param {string} paymentData.razorpayPaymentId - Payment ID from Razorpay
 * @param {string} paymentData.razorpayOrderId - Order ID from Razorpay
 * @param {string} paymentData.razorpaySignature - Payment signature from Razorpay
 * @returns {Promise} API response with verification status
 */
export const verifyPayment = async (token, paymentData) => {
  try {
    const response = await api.post(
      '/payment/verify',
      {
        razorpayPaymentId: paymentData.razorpayPaymentId,
        razorpayOrderId: paymentData.razorpayOrderId,
        razorpaySignature: paymentData.razorpaySignature,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    // Handle different error types
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      // Create error with appropriate message
      const errorMessage = data?.message || 'Payment verification failed';
      
      // Re-throw with response data for easier error handling
      const apiError = new Error(errorMessage);
      apiError.response = error.response;
      apiError.status = status;
      throw apiError;
    } else if (error.request) {
      // Request was made but no response received
      throw new Error('Network error. Please check your connection and try again.');
    } else {
      // Something else happened
      throw new Error(error.message || 'An unexpected error occurred');
    }
  }
};
