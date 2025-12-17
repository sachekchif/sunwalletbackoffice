import { ReactNode, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  DollarCircleOutlined, 
  SecurityScanOutlined, 
  RocketOutlined,
  LineChartOutlined,
  TeamOutlined,
  SyncOutlined,
  CheckCircleOutlined,
  ThunderboltOutlined
} from "@ant-design/icons";

interface AuthLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  showStats?: boolean;
}

// Merchant-focused animations
const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

const featureCards = [
  {
    icon: <DollarCircleOutlined className="!text-green-500 text-xl" />,
    title: "Instant Settlements",
    description: "Get paid instantly without delays",
    color: "from-green-50 to-green-100",
    iconBg: "bg-green-100"
  },
  {
    icon: <SecurityScanOutlined className="!text-blue-500 text-xl" />,
    title: "Bank-Level Security",
    description: "Your money is safe with us",
    color: "from-blue-50 to-blue-100",
    iconBg: "bg-blue-100"
  },
  {
    icon: <RocketOutlined className="!text-purple-500 text-xl" />,
    title: "Quick Onboarding",
    description: "Start accepting payments in minutes",
    color: "from-purple-50 to-purple-100",
    iconBg: "bg-purple-100"
  },
  {
    icon: <LineChartOutlined className="!text-orange-500 text-xl" />,
    title: "Real-time Analytics",
    description: "Track every transaction live",
    color: "from-orange-50 to-orange-100",
    iconBg: "bg-orange-100"
  },
  {
    icon: <TeamOutlined className="!text-cyan-500 text-xl" />,
    title: "Customer Management",
    description: "Manage all customers in one place",
    color: "from-cyan-50 to-cyan-100",
    iconBg: "bg-cyan-100"
  },
  {
    icon: <SyncOutlined className="!text-indigo-500 text-xl" />,
    title: "Auto Reconciliations",
    description: "Automated daily settlements",
    color: "from-indigo-50 to-indigo-100",
    iconBg: "bg-indigo-100"
  }
];

const transactionStats = [
  { label: "Today's Volume", value: "₦4.8M", change: "+12%" },
  { label: "Active Customers", value: "1,243", change: "+5%" },
  { label: "Success Rate", value: "99.7%", trend: "up" },
  { label: "Avg. Settlement", value: "2 mins", trend: "fast" }
];

const AuthLayout = ({ 
  children, 
  title = "Grow Your Business with Smart Payments",
  subtitle = "Accept payments, manage customers, and track revenue—all in one powerful dashboard designed for Nigerian merchants who mean business.",
  showStats = true 
}: AuthLayoutProps) => {
  const [animatedFeatures, setAnimatedFeatures] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedFeatures(true);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative h-full bg-gradient-to-br from-gray-900 to-gray-950 rounded-xl overflow-hidden">
      {/* Animated background elements */}
      <motion.div 
        className="absolute inset-0 bg-gradient-to-br from-green-900/10 to-blue-900/10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      />
      
      {/* Floating circles */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-gradient-to-r from-green-500/10 to-blue-500/10 blur-3xl"
        animate={{ 
          scale: [1, 1.2, 1],
          rotate: [0, 180, 360]
        }}
        transition={{ 
          duration: 20,
          repeat: Infinity,
          ease: "linear"
        }}
      />
      
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-10 rounded-xl"
        style={{ backgroundImage: `url('/api/placeholder/1920/1080')` }}
      />
      
      <div className="relative z-10 h-full flex flex-col justify-center px-12 py-8">
        {/* Main header with animation */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-8"
        >
          <h1 className="text-white mb-4 font-bold text-4xl leading-tight">
            {title}
          </h1>
          <p className="text-gray-300 text-lg max-w-2xl">
            {subtitle}
          </p>
        </motion.div>

        {/* Transaction Stats - Conditionally shown */}
        {showStats && (
          <motion.div 
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
            variants={staggerContainer}
            initial="initial"
            animate={animatedFeatures ? "animate" : "initial"}
          >
            {transactionStats.map((stat, index) => (
              <motion.div
                key={stat.label}
                variants={fadeInUp}
                className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10"
              >
                <div className="text-gray-400 text-sm mb-1">{stat.label}</div>
                <div className="text-white text-2xl font-bold">{stat.value}</div>
                {stat.change && (
                  <div className="text-green-400 text-xs mt-1 flex items-center">
                    <CheckCircleOutlined className="mr-1" /> {stat.change}
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Feature Cards Grid */}
        <motion.div 
          className="grid grid-cols-2 gap-4 mb-8"
          variants={staggerContainer}
          initial="initial"
          animate={animatedFeatures ? "animate" : "initial"}
        >
          {featureCards.map((feature, index) => (
            <motion.div
              key={feature.title}
              variants={fadeInUp}
              whileHover={{ scale: 1.05, y: -5 }}
              className={`bg-gradient-to-br ${feature.color} rounded-xl p-4 border border-white/20 backdrop-blur-sm`}
            >
              <div className="flex items-start gap-3">
                <div className={`${feature.iconBg} p-2 rounded-lg`}>
                  {feature.icon}
                </div>
                <div>
                  <h3 className="text-gray-800 font-semibold mb-1">{feature.title}</h3>
                  <p className="text-gray-600 text-sm">{feature.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Transaction Flow Image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="mb-6"
        >
          <div className="relative rounded-xl overflow-hidden border-2 border-green-500/30 shadow-2xl shadow-green-500/20">
            <img 
              src="/api/placeholder/800/300" 
              alt="Transaction flow" 
              className="w-full h-48 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 to-transparent" />
            <div className="absolute bottom-4 left-4 text-white">
              <ThunderboltOutlined className="text-yellow-400 mr-2" />
              <span className="font-semibold">Live Transaction Flow</span>
            </div>
          </div>
        </motion.div>

        {/* Testimonial/Trust Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="flex items-center justify-between mt-4 pt-4 border-t border-white/10"
        >
          <div className="text-gray-400">
            <span className="text-green-400 font-semibold">2,500+</span> Nigerian businesses trust us
          </div>
          <div className="flex -space-x-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div 
                key={i}
                className="w-8 h-8 rounded-full bg-gradient-to-r from-green-400 to-blue-400 border-2 border-gray-900"
              />
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AuthLayout;