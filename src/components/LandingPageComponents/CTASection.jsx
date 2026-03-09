import { motion } from 'framer-motion';
import { ArrowRight, Heart } from 'lucide-react';

const CTASection = () => {
  return (
    <section className="py-12 sm:py-16 md:py-20 lg:py-24 bg-gradient-to-r from-red-600 to-red-700">
      <div className="w-full px-0 text-center">
        <div className="px-3 sm:px-4 md:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="inline-flex items-center justify-center mb-4 sm:mb-5 md:mb-6"
            animate={{
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <Heart className="h-10 w-10 sm:h-12 sm:w-12 md:h-14 md:w-14 text-white" fill="currentColor" />
          </motion.div>
          
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-white mb-4 sm:mb-5 md:mb-6 px-4">
            Ready to Save a Life Today?
          </h2>
          
          <p className="text-base sm:text-lg md:text-xl text-red-100 mb-6 sm:mb-7 md:mb-8 max-w-2xl mx-auto px-4">
            Join thousands of donors and seekers making a difference in India. 
            Your registration could save someone's life.
          </p>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-6 sm:px-8 md:px-10 py-3 sm:py-3.5 md:py-4 bg-white text-red-600 rounded-lg font-bold text-sm sm:text-base md:text-lg shadow-xl hover:bg-gray-50 transition-colors flex items-center gap-2 mx-auto"
          >
            Register Now
            <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
          </motion.button>
        </motion.div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
