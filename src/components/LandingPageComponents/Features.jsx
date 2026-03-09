import { motion } from 'framer-motion';
import { User, Building2, Zap, Users, Clock, Shield } from 'lucide-react';

const Features = () => {
  const features = [
    {
      icon: User,
      title: 'Individual Donors',
      description: 'Register as a person (age 18-65) with your blood group. Help save lives in your community.',
      color: 'text-red-600',
    },
    {
      icon: Building2,
      title: 'Institutional Donors',
      description: 'NGOs, hospitals, and blood banks can register to manage their donation programs efficiently.',
      color: 'text-blue-600',
    },
    {
      icon: Zap,
      title: 'Smart Matching System',
      description: 'Our intelligent algorithm matches blood requests with available donors instantly.',
      color: 'text-yellow-600',
    },
    {
      icon: Users,
      title: 'Multi-Role User System',
      description: 'One account can serve as both donor and seeker. Switch roles seamlessly.',
      color: 'text-purple-600',
    },
    {
      icon: Clock,
      title: 'Fast Emergency Support',
      description: 'Get immediate notifications and respond to urgent blood requests quickly.',
      color: 'text-green-600',
    },
    {
      icon: Shield,
      title: 'Secure & Trusted',
      description: 'Your data is protected. Verified donors and secure platform for all users.',
      color: 'text-indigo-600',
    },
  ];

  return (
    <section id="about" className="py-12 sm:py-16 md:py-20 lg:py-24 bg-gradient-to-br from-gray-50 to-white">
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
            Why Choose DonorGO?
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-2xl mx-auto px-4">
            Features designed to make blood donation accessible and efficient
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -5, scale: 1.02 }}
                className="bg-white p-4 sm:p-5 md:p-6 rounded-lg sm:rounded-xl shadow-md border border-gray-100 hover:shadow-lg transition-all"
              >
                <Icon className={`h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10 ${feature.color} mb-3 sm:mb-4`} />
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2 sm:mb-3">
                  {feature.title}
                </h3>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                  {feature.description}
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

export default Features;
