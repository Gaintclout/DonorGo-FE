import { motion } from 'framer-motion';
import { Droplet } from 'lucide-react';

const BloodGroupsPreview = () => {
  const bloodGroups = [
    { type: 'A+', available: true },
    { type: 'A-', available: true },
    { type: 'B+', available: true },
    { type: 'B-', available: false },
    { type: 'AB+', available: true },
    { type: 'AB-', available: false },
    { type: 'O+', available: true },
    { type: 'O-', available: true },
  ];

  return (
    <section className="py-12 sm:py-16 md:py-20 lg:py-24 bg-white">
      <div className="w-full px-0">
        <div className="px-3 sm:px-4 md:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8 sm:mb-10 md:mb-12"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-3 sm:mb-4">
            Blood Group Availability
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-2xl mx-auto px-4">
            Check available blood groups in our network
          </p>
        </motion.div>

        <div className="flex flex-wrap justify-center gap-3 sm:gap-4 md:gap-5">
          {bloodGroups.map((group, index) => (
            <motion.div
              key={group.type}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              whileHover={{ scale: 1.1, y: -5 }}
              className={`relative px-4 sm:px-5 md:px-6 py-2.5 sm:py-3 md:py-4 rounded-lg font-semibold text-sm sm:text-base md:text-lg shadow-md transition-all ${
                group.available
                  ? 'bg-red-100 text-red-700 border-2 border-red-300'
                  : 'bg-gray-100 text-gray-400 border-2 border-gray-300'
              }`}
            >
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Droplet className={`h-4 w-4 sm:h-5 sm:w-5 ${group.available ? 'text-red-600' : 'text-gray-400'}`} />
                <span>{group.type}</span>
              </div>
              {group.available && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full"
                >
                  Available
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="text-center text-gray-500 mt-6 sm:mt-8 text-xs sm:text-sm"
        >
          * Availability shown is for demonstration purposes only
        </motion.p>
        </div>
      </div>
    </section>
  );
};

export default BloodGroupsPreview;
