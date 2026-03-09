import api from '../api/axios';

/**
 * Post-payment login - Get access and refresh tokens after successful payment
 * @param {string} paymentId - Razorpay payment ID
 * @param {string} orderId - Razorpay order ID (optional)
 * @returns {Promise} API response with access token and refresh token
 */
export const postPaymentLogin = async (paymentId, orderId = null) => {
  try {
    const body = { paymentId };
    if (orderId) {
      body.orderId = orderId;
    }

    // Post-payment-login is a public endpoint (no auth required)
    // The axios interceptor will skip adding Authorization header for this endpoint
    const response = await api.post('/auth/post-payment-login', body);
    return response.data;
  } catch (error) {
    // Handle different error types
    if (error.response) {
      const { status, data } = error.response;
      const errorMessage = data?.message || 'Post-payment login failed';
      
      const apiError = new Error(errorMessage);
      apiError.response = error.response;
      apiError.status = status;
      throw apiError;
    } else if (error.request) {
      throw new Error('Network error. Please check your connection and try again.');
    } else {
      throw new Error(error.message || 'An unexpected error occurred');
    }
  }
};

/**
 * Refresh access token using refresh token (sent via HttpOnly cookie)
 * @returns {Promise} API response with new access token and rotated refresh token
 */
export const refreshAccessToken = async () => {
  try {
    const response = await api.post('/auth/refresh', {});
    return response.data;
  } catch (error) {
    // Handle different error types
    if (error.response) {
      const { status, data } = error.response;
      const errorMessage = data?.message || 'Token refresh failed';
      
      const apiError = new Error(errorMessage);
      apiError.response = error.response;
      apiError.status = status;
      throw apiError;
    } else if (error.request) {
      throw new Error('Network error. Please check your connection and try again.');
    } else {
      throw new Error(error.message || 'An unexpected error occurred');
    }
  }
};

/**
 * Logout user - Revoke refresh tokens
 * @param {string} accessToken - Current access token
 * @param {boolean} logoutAllDevices - If true, logout from all devices
 * @param {string} refreshToken - Specific refresh token to revoke (optional)
 * @returns {Promise} API response
 */
export const logout = async (accessToken, logoutAllDevices = true, refreshToken = null) => {
  try {
    const body = {};
    if (logoutAllDevices !== undefined) {
      body.logoutAllDevices = logoutAllDevices;
    }
    if (refreshToken) {
      body.refreshToken = refreshToken;
    }

    const response = await api.post(
      '/auth/logout',
      body,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    // Handle different error types
    if (error.response) {
      const { status, data } = error.response;
      const errorMessage = data?.message || 'Logout failed';
      
      const apiError = new Error(errorMessage);
      apiError.response = error.response;
      apiError.status = status;
      throw apiError;
    } else if (error.request) {
      throw new Error('Network error. Please check your connection and try again.');
    } else {
      throw new Error(error.message || 'An unexpected error occurred');
    }
  }
};
