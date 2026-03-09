import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Droplet,
  Loader2,
  CheckCircle2,
  Eye,
  EyeOff,
  User,
  Lock,
  MapPin,
  Calendar,
  Phone,
} from 'lucide-react';
import { registerUser } from '../../service/registerEndpoint';
import { getCurrentLocation } from '../../utils/locationUtils';
import { userRegistrationSchema } from '../../utils/validations';

const RegisterPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [locationStatus, setLocationStatus] = useState('idle'); // 'idle', 'capturing', 'captured', 'failed'
  const [location, setLocation] = useState(null);

  const methods = useForm({
    resolver: zodResolver(userRegistrationSchema),
    defaultValues: {
      fullName: '',
      mobileNumber: '',
      gender: '',
      dateOfBirth: '',
      bloodGroup: '',
      password: '',
      confirmPassword: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      latitude: null,
      longitude: null,
    },
    mode: 'onChange',
  });

  const { handleSubmit, formState: { errors }, setValue, watch } = methods;

  const onSubmit = async (data) => {
    console.log('🔵 [DEBUG] onSubmit called with data:', data);
    console.log('🔵 [DEBUG] Form errors:', errors);
    console.log('🔵 [DEBUG] Location status:', locationStatus);
    
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      console.log('🔵 [DEBUG] Starting location request...');
      // Request location when Complete Registration is clicked
      setLocationStatus('capturing');
      
      console.log('🔵 [DEBUG] Checking geolocation support...');
      if (!navigator.geolocation) {
        console.error('❌ [DEBUG] Geolocation not supported');
        setLocationStatus('failed');
        setError('Geolocation is not supported by your browser.');
        setLoading(false);
        return;
      }
      
      console.log('🔵 [DEBUG] Calling getCurrentLocation()...');
      const loc = await getCurrentLocation();
      console.log('🔵 [DEBUG] Location result:', loc);
      
      if (!loc || !loc.latitude || !loc.longitude) {
        console.error('❌ [DEBUG] Location capture failed after retries:', loc);
        setLocationStatus('failed');
        setError('Location is required. Please allow location access and try again. Make sure your GPS is enabled and try again.');
        setLoading(false);
        return;
      }

      console.log('✅ [DEBUG] Location captured successfully:', loc);
      // Location captured successfully
      setLocation(loc);
      setLocationStatus('captured');
      setValue('latitude', loc.latitude);
      setValue('longitude', loc.longitude);

      // Prepare request data
      const requestData = {
        fullName: data.fullName.trim(),
        mobileNumber: data.mobileNumber,
        gender: data.gender,
        dateOfBirth: data.dateOfBirth,
        bloodGroup: data.bloodGroup,
        password: data.password,
        confirmPassword: data.confirmPassword,
        address: data.address.trim(),
        city: data.city.trim(),
        state: data.state.trim(),
        pincode: data.pincode,
        latitude: loc.latitude,
        longitude: loc.longitude,
      };

      console.log('🔵 [DEBUG] Sending registration request:', { ...requestData, password: '***', confirmPassword: '***' });
      await registerUser(requestData);
      console.log('✅ [DEBUG] Registration successful');

      setSuccess(true);
      setLoading(false);

      // Redirect to login after 1.5 seconds
      setTimeout(() => {
        navigate('/auth?mode=login', { replace: true });
      }, 1500);
    } catch (err) {
      setLoading(false);
      console.error('Registration Error', err);

      let errorMessage = 'Registration failed. Please try again.';

      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (typeof err.response?.data === 'string') {
        errorMessage = err.response.data;
      } else if (err.response?.status === 409) {
        errorMessage = 'Mobile number is already registered. Please login instead.';
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(errorMessage);
    }
  };

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const genders = [
    { value: 'MALE', label: 'Male' },
    { value: 'FEMALE', label: 'Female' },
    { value: 'OTHER', label: 'Other' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-red-50 py-4 sm:py-6 md:py-8 px-3 sm:px-4 md:px-6 lg:px-8">
      <div className="w-full max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-lg sm:rounded-xl shadow-xl border border-gray-100 p-4 sm:p-6 md:p-8 lg:p-10 relative"
        >
          {/* Header with Logo */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 sm:mb-8">
            <div className="w-full sm:w-auto">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-1 sm:mb-2">
                Create Account
              </h1>
              <p className="text-sm sm:text-base text-gray-600">
                Join the community saving lives
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Droplet className="h-6 w-6 sm:h-8 sm:w-8 text-red-600" fill="currentColor" />
              <span className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">DonorGO</span>
            </div>
          </div>

          <FormProvider {...methods}>
            <form 
              onSubmit={(e) => {
                console.log('🔵 [DEBUG] Form submit event triggered');
                handleSubmit(onSubmit)(e);
              }} 
              className="space-y-6"
            >
              {/* Error Display */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 bg-red-50 text-red-700 rounded-lg text-sm border border-red-200"
                >
                  {error}
                </motion.div>
              )}

              {/* Success Display */}
              {success && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-3 bg-green-50 text-green-700 rounded-lg text-sm border border-green-200 flex items-center gap-2"
                >
                  <CheckCircle2 className="h-5 w-5" />
                  <span>Registration successful! Redirecting to login...</span>
                </motion.div>
              )}

              {/* Personal Information Section */}
              <div className="space-y-3 sm:space-y-4">
                <h3 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 border-b pb-2">
                  Personal Information
                </h3>

                {/* Full Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      {...methods.register('fullName')}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                      placeholder="Enter your full name"
                    />
                  </div>
                  {errors.fullName && (
                    <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>
                  )}
                </div>

                {/* Mobile Number */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mobile Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="tel"
                      maxLength={10}
                      {...methods.register('mobileNumber')}
                      onInput={(e) => {
                        e.target.value = e.target.value.replace(/[^0-9]/g, '');
                      }}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                      placeholder="10 digit mobile number"
                    />
                  </div>
                  {errors.mobileNumber && (
                    <p className="text-red-500 text-xs mt-1">{errors.mobileNumber.message}</p>
                  )}
                </div>

                {/* Gender and Date of Birth Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  {/* Gender */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Gender
                    </label>
                    <div className="relative">
                      <select
                        {...methods.register('gender')}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none appearance-none bg-white cursor-pointer hover:border-gray-400 transition-colors text-gray-900 pr-10"
                      >
                        <option value="" className="text-gray-500">Select gender</option>
                        {genders.map((gender) => (
                          <option key={gender.value} value={gender.value} className="text-gray-900 py-2">
                            {gender.label}
                          </option>
                        ))}
                      </select>
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                    {errors.gender && (
                      <p className="text-red-500 text-xs mt-1">{errors.gender.message}</p>
                    )}
                  </div>

                  {/* Date of Birth */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date of Birth
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="date"
                        {...methods.register('dateOfBirth')}
                        max={new Date().toISOString().split('T')[0]}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                      />
                    </div>
                    {errors.dateOfBirth && (
                      <p className="text-red-500 text-xs mt-1">{errors.dateOfBirth.message}</p>
                    )}
                  </div>
                </div>

                {/* Blood Group */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Blood Group
                  </label>
                  <div className="relative">
                    <select
                      {...methods.register('bloodGroup')}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none appearance-none bg-white cursor-pointer hover:border-gray-400 transition-colors text-gray-900 pr-10"
                    >
                      <option value="" className="text-gray-500">Select blood group</option>
                      {bloodGroups.map((bg) => (
                        <option key={bg} value={bg} className="text-gray-900 py-2">
                          {bg}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                  {errors.bloodGroup && (
                    <p className="text-red-500 text-xs mt-1">{errors.bloodGroup.message}</p>
                  )}
                </div>
              </div>

              {/* Security Section */}
              <div className="space-y-3 sm:space-y-4">
                <h3 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 border-b pb-2">
                  Security
                </h3>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      {...methods.register('password')}
                      className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                      placeholder="Create a strong password (min 8 characters)"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      {...methods.register('confirmPassword')}
                      className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                      placeholder="Confirm your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>
                  )}
                </div>
              </div>

              {/* Location Section */}
              <div className="space-y-3 sm:space-y-4">
                <h3 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 border-b pb-2">
                  Location
                </h3>

                {/* Location Status */}
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-gray-400" />
                    <span className="text-sm text-gray-700">
                      {locationStatus === 'idle' && (
                        <span className="text-gray-600">
                          Location will be requested when you click "Complete Registration"
                        </span>
                      )}
                      {locationStatus === 'capturing' && (
                        <span className="flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Requesting your location...
                        </span>
                      )}
                      {locationStatus === 'captured' && (
                        <span className="flex items-center gap-2 text-green-600">
                          <CheckCircle2 className="h-4 w-4" />
                          Location captured: {location?.latitude?.toFixed(6)}, {location?.longitude?.toFixed(6)}
                        </span>
                      )}
                      {locationStatus === 'failed' && (
                        <span className="text-red-600">
                          Location capture failed. Please allow location access and try again.
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Address */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      {...methods.register('address')}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                      placeholder="Street address"
                    />
                  </div>
                  {errors.address && (
                    <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>
                  )}
                </div>

                {/* City, State, Pincode Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                  {/* City */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      City
                    </label>
                    <input
                      type="text"
                      {...methods.register('city')}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                      placeholder="City"
                    />
                    {errors.city && (
                      <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>
                    )}
                  </div>

                  {/* State */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      State
                    </label>
                    <input
                      type="text"
                      {...methods.register('state')}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                      placeholder="State"
                    />
                    {errors.state && (
                      <p className="text-red-500 text-xs mt-1">{errors.state.message}</p>
                    )}
                  </div>

                  {/* Pincode */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Pincode
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      {...methods.register('pincode')}
                      onInput={(e) => {
                        e.target.value = e.target.value.replace(/[^0-9]/g, '');
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                      placeholder="6 digits"
                    />
                    {errors.pincode && (
                      <p className="text-red-500 text-xs mt-1">{errors.pincode.message}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={loading || success}
                onClick={() => {
                  console.log('🔵 [DEBUG] Complete Registration button clicked');
                  console.log('🔵 [DEBUG] Current form errors:', Object.keys(errors).length > 0 ? errors : 'No errors');
                }}
                whileHover={{ scale: loading || success ? 1 : 1.02 }}
                whileTap={{ scale: loading || success ? 1 : 0.98 }}
                className="w-full py-2.5 sm:py-3 md:py-3.5 bg-red-600 text-white rounded-lg text-sm sm:text-base font-semibold hover:bg-red-700 transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  locationStatus === 'capturing' ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Requesting location...
                    </>
                  ) : (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Registering...
                    </>
                  )
                ) : success ? (
                  <>
                    <CheckCircle2 className="h-5 w-5" />
                    Registration Successful!
                  </>
                ) : (
                  'Complete Registration'
                )}
              </motion.button>

              {/* Login Link */}
              <div className="text-center">
                <p className="text-sm text-gray-600">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/auth?mode=login')}
                    className="text-red-600 hover:text-red-700 font-semibold"
                  >
                    Sign in here
                  </button>
                </p>
              </div>
            </form>
          </FormProvider>
        </motion.div>
      </div>
    </div>
  );
};

export default RegisterPage;
