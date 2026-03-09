import api from '../api/axios';

/**
 * Search for nearby donors
 * @param {Object} params - Search parameters
 * @param {number} params.latitude - User's latitude
 * @param {number} params.longitude - User's longitude
 * @param {number} params.radius_km - Search radius in kilometers (default: 10)
 * @param {number} params.page - Page number (default: 1)
 * @param {number} params.page_size - Results per page (default: 10)
 * @param {string} params.blood_group - Optional blood group filter (e.g., "O+")
 * @returns {Promise} API response with donors and session info
 */
export const searchNearbyDonors = async (params) => {
  try {
    const queryParams = new URLSearchParams();
    queryParams.append('latitude', params.latitude.toString());
    queryParams.append('longitude', params.longitude.toString());
    queryParams.append('radius_km', (params.radius_km || 10).toString());
    queryParams.append('page', (params.page || 1).toString());
    queryParams.append('page_size', (params.page_size || 10).toString());
    
    if (params.blood_group) {
      queryParams.append('blood_group', params.blood_group);
    }

    const response = await api.get(`/donors/nearby?${queryParams.toString()}`);
    return response.data;
  } catch (error) {
    // Handle different error types
    if (error.response) {
      const { status, data } = error.response;
      const errorMessage = data?.message || 'Failed to search donors';
      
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
 * Get detailed information about a specific donor
 * @param {number} donorId - Donor's user ID
 * @returns {Promise} API response with donor details
 */
export const getDonorDetails = async (donorId) => {
  try {
    const response = await api.get(`/donors/${donorId}/details`);
    return response.data;
  } catch (error) {
    // Handle different error types
    if (error.response) {
      const { status, data } = error.response;
      const errorMessage = data?.message || 'Failed to get donor details';
      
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
