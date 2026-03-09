/**
 * Get current location using browser Geolocation API with retry mechanism
 * @param {number} maxRetries - Maximum number of retry attempts (default: 2)
 * @returns {Promise<{latitude: number, longitude: number} | null>}
 */
export const getCurrentLocation = (maxRetries = 2) => {
  return new Promise((resolve) => {
    console.log('🔵 [DEBUG] getCurrentLocation called');
    // Check if geolocation is supported
    if (!navigator.geolocation) {
      console.warn('❌ [DEBUG] Geolocation is not supported by this browser');
      resolve(null);
      return;
    }

    const attemptLocation = (attemptNumber = 1) => {
      console.log(`🔵 [DEBUG] Geolocation attempt ${attemptNumber}/${maxRetries + 1}`);
      const options = {
        enableHighAccuracy: true,
        timeout: 15000, // 15 seconds (increased from 10)
        maximumAge: attemptNumber > 1 ? 60000 : 0, // Allow cached position on retry
      };

      console.log('🔵 [DEBUG] Calling navigator.geolocation.getCurrentPosition...');
      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log('✅ [DEBUG] Position received:', position);
          const { latitude, longitude } = position.coords;
          
          // Validate coordinates are within valid ranges
          if (
            typeof latitude === 'number' &&
            typeof longitude === 'number' &&
            latitude >= -90 &&
            latitude <= 90 &&
            longitude >= -180 &&
            longitude <= 180
          ) {
            console.log('✅ [DEBUG] Valid coordinates:', { latitude, longitude });
            resolve({ latitude, longitude });
          } else {
            console.error('❌ [DEBUG] Invalid coordinates received:', { latitude, longitude });
            // Retry if we have attempts left
            if (attemptNumber <= maxRetries) {
              console.log(`🔵 [DEBUG] Retrying location request (attempt ${attemptNumber + 1})...`);
              setTimeout(() => attemptLocation(attemptNumber + 1), 1000);
            } else {
              resolve(null);
            }
          }
        },
        (error) => {
          // Handle different error types
          let errorMessage = 'Failed to get location';
          let shouldRetry = false;
          
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Location permission denied. Please enable location access.';
              console.error('❌ [DEBUG] PERMISSION_DENIED:', error);
              // Don't retry on permission denied
              shouldRetry = false;
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Location information unavailable.';
              console.error('❌ [DEBUG] POSITION_UNAVAILABLE:', error);
              // Retry on unavailable
              shouldRetry = attemptNumber <= maxRetries;
              break;
            case error.TIMEOUT:
              errorMessage = 'Location request timed out.';
              console.error('❌ [DEBUG] TIMEOUT:', error);
              // Retry on timeout
              shouldRetry = attemptNumber <= maxRetries;
              break;
            default:
              errorMessage = 'An unknown error occurred while getting location.';
              console.error('❌ [DEBUG] Unknown error:', error);
              // Retry on unknown errors
              shouldRetry = attemptNumber <= maxRetries;
              break;
          }
          
          console.warn('❌ [DEBUG] Geolocation error:', errorMessage, error);
          
          // Retry if applicable
          if (shouldRetry) {
            console.log(`🔵 [DEBUG] Retrying location request (attempt ${attemptNumber + 1})...`);
            setTimeout(() => attemptLocation(attemptNumber + 1), 1000);
          } else {
            resolve(null);
          }
        },
        options
      );
    };

    attemptLocation();
  });
};
