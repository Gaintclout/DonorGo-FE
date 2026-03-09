import api from '../api/axios';

/**
 * Login a user with mobile number and password
 * @param {string} mobileNumber - User's mobile number (10 digits)
 * @param {string} password - User's password
 * @returns {Promise} API response with TX_PAYMENT token for unpaid users
 */
export const loginUser = async (mobileNumber, password) => {
  try {
    const response = await api.post('/auth/login', {
      mobileNumber,
      password,
    });
    return response.data;
  } catch (error) {
    // Handle different error types
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      // Create error with appropriate message based on status code
      let errorMessage = data?.message || 'Login failed';
      
      // Handle validation errors (400) - format field errors
      if (status === 400 && data?.errors) {
        const errorFields = Object.entries(data.errors)
          .map(([field, message]) => `${field}: ${message}`)
          .join(', ');
        errorMessage = errorFields || errorMessage;
      }
      
      // Re-throw with response data for easier error handling
      const apiError = new Error(errorMessage);
      apiError.response = error.response;
      apiError.status = status;
      apiError.errors = data?.errors; // Include validation errors if present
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
