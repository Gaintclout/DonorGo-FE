import { motion } from 'framer-motion';
import { UserPlus, Search, Users } from 'lucide-react';

const HowItWorks = () => {
  const steps = [
    {
      icon: UserPlus,
      title: 'For Donors',
      description: 'Register as an individual or institution. Set your availability and blood group. Help save lives when needed.',
      color: 'bg-red-100 text-red-600',
    },
    {
      icon: Search,
      title: 'For Seekers',
      description: 'Request blood during emergencies. Our smart matching system connects you with available donors instantly.',
      color: 'bg-blue-100 text-blue-600',
    },
    {
      icon: Users,
      title: 'For Both',
      description: 'Create a unified profile. Switch between donor and seeker roles seamlessly. One account, multiple ways to help.',
      color: 'bg-purple-100 text-purple-600',
    },
  ];

  return (
    <section id="how-it-works" className="py-12 sm:py-16 md:py-20 lg:py-24 bg-white">
      <div className="w-full px-0">
        <div className="px-3 sm:px-4 md:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8 sm:mb-12 md:mb-16"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-3 sm:mb-4">
            How DonorGO Works
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-2xl mx-auto px-4">
            Simple steps to make a difference in someone's life
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 md:gap-10">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                whileHover={{ y: -10, scale: 1.02 }}
                className="bg-white p-4 sm:p-6 md:p-8 rounded-lg sm:rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
              >
                <div className={`${step.color} w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center mb-4 sm:mb-5 md:mb-6 mx-auto`}>
                  <Icon className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8" />
                </div>
                <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-3 sm:mb-4 text-center">
                  {step.title}
                </h3>
                <p className="text-sm sm:text-base text-gray-600 text-center leading-relaxed">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
