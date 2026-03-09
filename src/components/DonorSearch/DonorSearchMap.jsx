import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Search, Loader2, AlertCircle, MapPin } from 'lucide-react';
import mapboxgl from 'mapbox-gl';
import { useAuth } from '../../context/AuthContext';
import { searchNearbyDonors, getDonorDetails } from '../../service/donorEndpoint';
import DonorDetailsModal from './DonorDetailsModal';

// Set Mapbox access token
mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN || '';

const DonorSearchMap = ({ onBack }) => {
  const { accessToken, isAuthenticated } = useAuth();
  const mapContainer = useRef(null);
  const map = useRef(null);
  const markersRef = useRef([]);

  const [userLocation, setUserLocation] = useState(null);
  const [donors, setDonors] = useState([]);
  const [selectedDonor, setSelectedDonor] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [locationError, setLocationError] = useState(null);
  
  // Search parameters
  const [radius, setRadius] = useState(10);
  const [bloodGroup, setBloodGroup] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [totalDonors, setTotalDonors] = useState(0);
  
  // Session management
  const [sessionId, setSessionId] = useState(null);
  const [sessionExpiresAt, setSessionExpiresAt] = useState(null);

  // Blood group options
  const bloodGroups = ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  // Get user location
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      // Fallback to India center
      setUserLocation({ latitude: 20.5937, longitude: 78.9629 });
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ latitude, longitude });
        setLocationError(null);
        setLoading(false);
      },
      (err) => {
        console.error('Location error:', err);
        setLocationError('Location access denied. Using default location.');
        // Fallback to India center
        setUserLocation({ latitude: 20.5937, longitude: 78.9629 });
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }, []);

  // Initialize map when user location is available
  useEffect(() => {
    if (!userLocation || !mapContainer.current || map.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [userLocation.longitude, userLocation.latitude],
      zoom: 12,
    });

    // Add user location marker
    new mapboxgl.Marker({ color: '#10B981' }) // Green for user
      .setLngLat([userLocation.longitude, userLocation.latitude])
      .setPopup(new mapboxgl.Popup().setHTML('<strong>Your Location</strong>'))
      .addTo(map.current);

    // Search for donors automatically after map is ready
    if (accessToken && isAuthenticated) {
      // Small delay to ensure map is fully initialized
      setTimeout(() => {
        handleSearch(1);
      }, 500);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userLocation, accessToken, isAuthenticated]);

  // Clear markers function
  const clearMarkers = () => {
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];
  };

  // Add markers to map
  const addMarkersToMap = (donorsList) => {
    if (!map.current) return;

    clearMarkers();

    donorsList.forEach((donor) => {
      const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(`
        <div class="p-2">
          <strong class="text-gray-900">${donor.fullName}</strong><br>
          <span class="text-red-600 font-semibold">${donor.bloodGroup}</span> | 
          <span class="text-gray-600">${donor.distanceKm.toFixed(1)} km away</span>
        </div>
      `);

      const marker = new mapboxgl.Marker({ color: '#DC2626' }) // Red for DonarGO theme
        .setLngLat(donor.coordinates)
        .setPopup(popup)
        .addTo(map.current);

      // Add click handler to marker
      marker.getElement().addEventListener('click', () => {
        handleMarkerClick(donor);
      });

      markersRef.current.push(marker);
    });

    // Fit map to show all markers and user location
    if (donorsList.length > 0) {
      const bounds = new mapboxgl.LngLatBounds();
      bounds.extend([userLocation.longitude, userLocation.latitude]);
      donorsList.forEach(donor => {
        bounds.extend(donor.coordinates);
      });
      map.current.fitBounds(bounds, { padding: 50 });
    }
  };

  // Handle marker click
  const handleMarkerClick = async (donor) => {
    try {
      setLoading(true);
      const response = await getDonorDetails(donor.donorId);
      if (response.status === 'SUCCESS' && response.data) {
        setSelectedDonor({ ...response.data, distanceKm: donor.distanceKm });
        setShowModal(true);
      }
    } catch (err) {
      setError(err.message || 'Failed to load donor details');
    } finally {
      setLoading(false);
    }
  };

  // Search for donors
  const handleSearch = async (page = 1) => {
    if (!userLocation || !accessToken || !isAuthenticated) {
      setError('Authentication required. Please login again.');
      return;
    }

    // Check if session is still valid
    if (sessionId && sessionExpiresAt && new Date(sessionExpiresAt) > new Date() && page === 1) {
      // Reuse existing session for first page
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await searchNearbyDonors({
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        radius_km: radius,
        page: page,
        page_size: 10,
        blood_group: bloodGroup || undefined,
      });

      if (response.status === 'SUCCESS' && response.data) {
        const { sessionId: newSessionId, sessionExpiresAt: newExpiresAt, donors: newDonors, totalDonors: total, currentPage, hasNextPage: hasNext } = response.data;

        if (page === 1) {
          // First page - replace donors
          setDonors(newDonors);
          setSessionId(newSessionId);
          setSessionExpiresAt(newExpiresAt);
          addMarkersToMap(newDonors);
        } else {
          // Subsequent pages - append donors
          setDonors(prev => {
            const updatedDonors = [...prev, ...newDonors];
            addMarkersToMap(updatedDonors);
            return updatedDonors;
          });
        }

        setTotalDonors(total);
        setCurrentPage(currentPage);
        setHasNextPage(hasNext);
      } else {
        setError('Unexpected response format from server');
      }
    } catch (err) {
      console.error('Donor search error:', err);
      setError(err.message || 'Failed to search donors');
      if (err.status === 401 || err.status === 403) {
        // Token expired or user not paid
        setError('Authentication failed. Please login again.');
        setTimeout(() => {
          window.location.href = '/auth';
        }, 2000);
      } else if (err.status === 400) {
        // Validation error or other 400 error
        setError(err.message || 'Invalid search parameters');
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle radius change
  const handleRadiusChange = (newRadius) => {
    setRadius(newRadius);
    setCurrentPage(1);
    setSessionId(null); // Reset session for new search
    setSessionExpiresAt(null);
  };

  // Handle blood group filter
  const handleBloodGroupChange = (newBloodGroup) => {
    setBloodGroup(newBloodGroup);
    setCurrentPage(1);
    setSessionId(null); // Reset session for new search
    setSessionExpiresAt(null);
  };

  // Load more donors (pagination)
  const handleLoadMore = () => {
    if (hasNextPage && !loading) {
      handleSearch(currentPage + 1);
    }
  };

  // Trigger search when filters change
  useEffect(() => {
    if (userLocation && map.current) {
      const timer = setTimeout(() => {
        handleSearch(1);
      }, 500); // Debounce

      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [radius, bloodGroup]);

  // Cleanup map on unmount
  useEffect(() => {
    return () => {
      if (map.current) {
        map.current.remove();
      }
      clearMarkers();
    };
  }, []);

  if (!userLocation) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-red-600 mx-auto mb-4" />
          <p className="text-gray-600">Getting your location...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-md z-10">
        <div className="px-4 py-3 flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-700 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="font-medium">Back to Dashboard</span>
          </button>
          <h2 className="text-lg font-bold text-gray-900">Find Nearby Donors</h2>
          <div className="w-24"></div> {/* Spacer for centering */}
        </div>

        {/* Search Controls */}
        <div className="px-4 pb-4 space-y-3">
          {locationError && (
            <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-3 py-2 rounded text-sm flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              {locationError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Radius Slider */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Radius: {radius} km
              </label>
              <input
                type="range"
                min="5"
                max="50"
                value={radius}
                onChange={(e) => handleRadiusChange(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Blood Group Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Blood Group Filter
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => handleBloodGroupChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
              >
                <option value="">All Blood Groups</option>
                {bloodGroups.filter(bg => bg).map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Map Container */}
      <div className="flex-1 relative">
        <div ref={mapContainer} className="w-full h-full" />

        {/* Loading Overlay */}
        {loading && (
          <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center z-20">
            <div className="bg-white rounded-lg p-4 flex items-center gap-3">
              <Loader2 className="h-5 w-5 animate-spin text-red-600" />
              <span className="text-gray-700">Searching for donors...</span>
            </div>
          </div>
        )}

        {/* Results Info */}
        {donors.length > 0 && (
          <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-3 z-10">
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="h-5 w-5 text-red-600" />
              <span className="font-semibold text-gray-900">{totalDonors} donors found</span>
            </div>
            {sessionExpiresAt && (
              <p className="text-xs text-gray-500">
                Session expires: {new Date(sessionExpiresAt).toLocaleTimeString()}
              </p>
            )}
          </div>
        )}

        {/* Load More Button */}
        {hasNextPage && donors.length > 0 && (
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-10">
            <button
              onClick={handleLoadMore}
              disabled={loading}
              className="bg-red-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-red-700 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Load More Donors
                </>
              )}
            </button>
          </div>
        )}

        {/* No Results Message */}
        {!loading && donors.length === 0 && !error && (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <div className="bg-white rounded-lg shadow-lg p-6 text-center max-w-md mx-4">
              <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Donors Found</h3>
              <p className="text-gray-600 mb-4">
                Try increasing the search radius or changing the blood group filter.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Donor Details Modal */}
      {showModal && selectedDonor && (
        <DonorDetailsModal
          donor={selectedDonor}
          onClose={() => {
            setShowModal(false);
            setSelectedDonor(null);
          }}
        />
      )}
    </div>
  );
};

export default DonorSearchMap;
