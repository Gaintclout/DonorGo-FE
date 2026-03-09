import { useState } from 'react';
import { Menu, X, Droplet, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isDonorListPage = location.pathname === '/donors';

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="w-full px-0">
        <div className="flex items-center h-14 sm:h-16 md:h-18 px-3 sm:px-4 md:px-6 lg:px-8 relative">
          {/* Logo and Title - Left */}
          <div className="flex items-center gap-4 sm:gap-8 md:gap-12 lg:gap-20">
            <Link to="/" className="flex-shrink-0">
              <motion.div 
                className="flex items-center space-x-1 sm:space-x-2 cursor-pointer"
                whileHover={{ scale: 1.05 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <Droplet className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-red-600" fill="currentColor" />
                <span className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">DonorGO</span>
              </motion.div>
            </Link>

            {/* Title - Only on Donor List Page */}
            {isDonorListPage && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4 }}
                className="hidden sm:flex items-center gap-2"
              >
                <div className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 bg-gradient-to-r from-red-50 to-red-100 rounded-lg border border-red-200">
                  <Search className="h-3 w-3 sm:h-4 sm:w-4 text-red-600" />
                  <span className="text-xs sm:text-sm md:text-base lg:text-lg font-bold text-red-600">
                    find donors required BLOOD GROUP!
                  </span>
                </div>
              </motion.div>
            )}
          </div>

          {/* Desktop Navigation - Right */}
          <div className="hidden lg:flex items-center space-x-4 xl:space-x-6 2xl:space-x-8 ml-auto">
            {!isDonorListPage && (
              <>
                <a 
                  href="#home" 
                  onClick={(e) => {
                    e.preventDefault();
                    if (location.pathname !== '/') {
                      navigate('/#home');
                    } else {
                      const element = document.getElementById('home');
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth' });
                      }
                    }
                  }}
                  className="text-gray-700 hover:text-red-600 transition-colors"
                >
                  Home
                </a>
                <a 
                  href="#about" 
                  onClick={(e) => {
                    e.preventDefault();
                    if (location.pathname !== '/') {
                      navigate('/#about');
                    } else {
                      const element = document.getElementById('about');
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth' });
                      }
                    }
                  }}
                  className="text-gray-700 hover:text-red-600 transition-colors"
                >
                  About
                </a>
                <a 
                  href="#how-it-works" 
                  onClick={(e) => {
                    e.preventDefault();
                    if (location.pathname !== '/') {
                      navigate('/#how-it-works');
                    } else {
                      const element = document.getElementById('how-it-works');
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth' });
                      }
                    }
                  }}
                  className="text-gray-700 hover:text-red-600 transition-colors"
                >
                  How It Works
                </a>
                <a 
                  href="#contact" 
                  onClick={(e) => {
                    e.preventDefault();
                    if (location.pathname !== '/') {
                      navigate('/#contact');
                    } else {
                      const element = document.getElementById('contact');
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth' });
                      }
                    }
                  }}
                  className="text-gray-700 hover:text-red-600 transition-colors"
                >
                  Contact
                </a>
              </>
            )}
            
            <div className="flex items-center">
              <button 
                onClick={() => navigate('/auth')}
                className="px-4 sm:px-5 md:px-6 py-1.5 sm:py-2 text-sm sm:text-base bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium shadow-md"
              >
                Login/Register
              </button>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden ml-auto">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-700 hover:text-red-600 p-1"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="lg:hidden bg-white border-t"
        >
          <div className="px-3 sm:px-4 pt-2 pb-4 space-y-2">
            {isDonorListPage ? (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4 }}
                className="flex items-center gap-2 py-2"
              >
                <div className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 bg-gradient-to-r from-red-50 to-red-100 rounded-lg border border-red-200">
                  <Search className="h-3 w-3 sm:h-4 sm:w-4 text-red-600" />
                  <span className="text-xs sm:text-sm font-bold text-red-600 lowercase">
                    find blood donors required group
                  </span>
                </div>
              </motion.div>
            ) : (
              <>
                <a 
                  href="#home" 
                  onClick={(e) => {
                    e.preventDefault();
                    setIsOpen(false);
                    if (location.pathname !== '/') {
                      navigate('/#home');
                    } else {
                      const element = document.getElementById('home');
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth' });
                      }
                    }
                  }}
                  className="block py-2 text-gray-700 hover:text-red-600"
                >
                  Home
                </a>
                <a 
                  href="#about" 
                  onClick={(e) => {
                    e.preventDefault();
                    setIsOpen(false);
                    if (location.pathname !== '/') {
                      navigate('/#about');
                    } else {
                      const element = document.getElementById('about');
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth' });
                      }
                    }
                  }}
                  className="block py-2 text-gray-700 hover:text-red-600"
                >
                  About
                </a>
                <a 
                  href="#how-it-works" 
                  onClick={(e) => {
                    e.preventDefault();
                    setIsOpen(false);
                    if (location.pathname !== '/') {
                      navigate('/#how-it-works');
                    } else {
                      const element = document.getElementById('how-it-works');
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth' });
                      }
                    }
                  }}
                  className="block py-2 text-gray-700 hover:text-red-600"
                >
                  How It Works
                </a>
                <a 
                  href="#contact" 
                  onClick={(e) => {
                    e.preventDefault();
                    setIsOpen(false);
                    if (location.pathname !== '/') {
                      navigate('/#contact');
                    } else {
                      const element = document.getElementById('contact');
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth' });
                      }
                    }
                  }}
                  className="block py-2 text-gray-700 hover:text-red-600"
                >
                  Contact
                </a>
              </>
            )}
            <div className="pt-3 sm:pt-4">
              <button 
                onClick={() => {
                  navigate('/auth');
                  setIsOpen(false);
                }}
                className="w-full py-2 sm:py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm sm:text-base font-medium"
              >
                Login/Register
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </nav>
  );
};

export default Navbar;
