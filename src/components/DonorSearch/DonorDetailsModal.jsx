import { motion } from 'framer-motion';
import { X, User, Droplet, MapPin, Phone, Mail, Calendar } from 'lucide-react';

const DonorDetailsModal = ({ donor, onClose }) => {
  if (!donor) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="bg-red-600 text-white p-4 rounded-t-lg flex items-center justify-between">
          <h2 className="text-xl font-bold">Donor Details</h2>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Name and Blood Group */}
          <div className="flex items-center gap-3 pb-4 border-b">
            <div className="bg-red-50 rounded-full p-3">
              <User className="h-8 w-8 text-red-600" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-900">{donor.fullName}</h3>
              <div className="flex items-center gap-2 mt-1">
                <Droplet className="h-5 w-5 text-red-600" fill="currentColor" />
                <span className="text-lg font-semibold text-red-600">{donor.bloodGroup}</span>
              </div>
            </div>
          </div>

          {/* Age and Gender */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-5 w-5 text-gray-600" />
                <span className="text-sm text-gray-600">Age</span>
              </div>
              <p className="text-lg font-semibold text-gray-900">{donor.age} years</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <User className="h-5 w-5 text-gray-600" />
                <span className="text-sm text-gray-600">Gender</span>
              </div>
              <p className="text-lg font-semibold text-gray-900">{donor.gender}</p>
            </div>
          </div>

          {/* Location */}
          {donor.city && (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="h-5 w-5 text-gray-600" />
                <span className="text-sm text-gray-600">Location</span>
              </div>
              <p className="text-lg font-semibold text-gray-900">
                {donor.city}
                {donor.state && `, ${donor.state}`}
              </p>
              {donor.distanceKm !== undefined && (
                <p className="text-sm text-gray-600 mt-1">
                  {donor.distanceKm.toFixed(1)} km away
                </p>
              )}
            </div>
          )}

          {/* Contact Preference */}
          {donor.contactPreference && (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                {donor.contactPreference === 'PHONE' ? (
                  <Phone className="h-5 w-5 text-gray-600" />
                ) : (
                  <Mail className="h-5 w-5 text-gray-600" />
                )}
                <span className="text-sm text-gray-600">Contact Preference</span>
              </div>
              <p className="text-lg font-semibold text-gray-900">
                {donor.contactPreference === 'PHONE' ? 'Phone' : 'Email'}
              </p>
            </div>
          )}

          {/* Note */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              Contact information will be shared after you initiate a request.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 rounded-b-lg">
          <button
            onClick={onClose}
            className="w-full py-2 px-4 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default DonorDetailsModal;
