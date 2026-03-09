import { motion } from 'framer-motion';
import { Droplet, Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer id="contact" className="bg-gray-900 text-gray-300 py-8 sm:py-10 md:py-12">
      <div className="w-full px-0">
        <div className="px-3 sm:px-4 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-6 sm:mb-8">
          {/* Logo and Description */}
          <div className="col-span-1 sm:col-span-2 lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex items-center space-x-2 mb-3 sm:mb-4"
            >
              <Droplet className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-red-600" fill="currentColor" />
              <span className="text-xl sm:text-2xl font-bold text-white">DonorGO</span>
            </motion.div>
            <p className="text-sm sm:text-base text-gray-400 mb-3 sm:mb-4 max-w-md">
              India's modern blood donation platform connecting donors and seekers. 
              Join us in saving lives, one donation at a time.
            </p>
            <div className="flex flex-col space-y-1.5 sm:space-y-2">
              <div className="flex items-center space-x-2">
                <Mail className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="text-xs sm:text-sm">contact@donargo.in</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="text-xs sm:text-sm">+91 1800-DONORGO</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="text-xs sm:text-sm">India</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-3 sm:mb-4 text-sm sm:text-base">Quick Links</h3>
            <ul className="space-y-1.5 sm:space-y-2">
              <li>
                <a href="#home" className="text-xs sm:text-sm hover:text-red-400 transition-colors">Home</a>
              </li>
              <li>
                <a href="#about" className="text-xs sm:text-sm hover:text-red-400 transition-colors">About</a>
              </li>
              <li>
                <a href="#how-it-works" className="text-xs sm:text-sm hover:text-red-400 transition-colors">How It Works</a>
              </li>
              <li>
                <a href="#contact" className="text-xs sm:text-sm hover:text-red-400 transition-colors">Contact</a>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-white font-semibold mb-3 sm:mb-4 text-sm sm:text-base">Resources</h3>
            <ul className="space-y-1.5 sm:space-y-2">
              <li>
                <a href="#" className="text-xs sm:text-sm hover:text-red-400 transition-colors">Become a Donor</a>
              </li>
              <li>
                <a href="#" className="text-xs sm:text-sm hover:text-red-400 transition-colors">Request Blood</a>
              </li>
              <li>
                <a href="#" className="text-xs sm:text-sm hover:text-red-400 transition-colors">FAQ</a>
              </li>
              <li>
                <a href="#" className="text-xs sm:text-sm hover:text-red-400 transition-colors">Privacy Policy</a>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-800 pt-6 sm:pt-8 text-center">
          <p className="text-xs sm:text-sm text-gray-400">
            © 2025 DonorGO. All rights reserved.
          </p>
        </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
