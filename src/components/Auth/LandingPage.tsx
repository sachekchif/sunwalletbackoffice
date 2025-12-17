// pages/LandingPage.tsx
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Row, Col } from 'antd';
import { motion } from 'framer-motion';
import { 
  LoginOutlined, 
  UserAddOutlined,
  CheckCircleOutlined,
  RocketOutlined,
  BarChartOutlined, 
  SecurityScanOutlined
} from '@ant-design/icons';
import { checkAuthStatus, ROUTES } from '../../router/Router';
import AuthLayout from './AuthLayout';

const LandingPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const { authToken, onboarded } = checkAuthStatus();
    
    if (authToken && onboarded) {
      navigate(ROUTES.APP);
    } else if (authToken && !onboarded) {
      navigate(ROUTES.ONBOARDING);
    }
  }, [navigate]);

  const benefits = [
    {
      icon: <RocketOutlined className="text-green-500" />,
      title: "Quick Setup",
      description: "Start accepting payments in under 5 minutes"
    },
    {
      icon: <SecurityScanOutlined className="text-blue-500" />,
      title: "Bank-Level Security",
      description: "PCI DSS compliant with end-to-end encryption"
    },
    {
      icon: <BarChartOutlined className="text-purple-500" />,
      title: "Real-time Analytics",
      description: "Monitor transactions and growth in real-time"
    }
  ];

  return (
    <div className="h-screen !bg-white overflow-hidden p-2">
      <Row className="h-full">
        {/* Left Side - Reusable AuthLayout */}
        <Col xs={0} md={14} className="h-full">
          <AuthLayout 
            title="Welcome to STB Wallets"
            subtitle="The most powerful payment platform for Nigerian businesses. Accept payments, manage customers, and grow your revenue—all in one place."
            showStats={true}
          />
        </Col>

        {/* Right Side - Choice Options */}
        <Col xs={24} md={10} className="h-full !bg-white p-10 px-6 sm:px-16 overflow-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full h-full flex flex-col items-center justify-center"
          >
            {/* Logo */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              className="mb-8"
            >
              <div className="w-20 h-20 rounded-full bg-gradient-to-r from-green-400 to-blue-500 flex items-center justify-center mx-auto shadow-xl">
                <div className="text-white text-2xl font-bold">₦</div>
              </div>
              <h1 className="text-3xl font-bold text-center mt-4 bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                STB Wallets
              </h1>
              <p className="text-gray-600 text-center text-sm mt-1">Merchant Portal</p>
            </motion.div>

            {/* Welcome Message */}
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                Start Your Payment Journey
              </h2>
              <p className="text-gray-600 max-w-md">
                Choose how you'd like to access your merchant dashboard
              </p>
            </div>

            {/* Option Cards */}
            <div className="space-y-4 w-full max-w-sm mb-8">
              {/* Login Option */}
              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(ROUTES.LOGIN)}
                className="w-full p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-100 rounded-2xl hover:border-blue-300 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                    <LoginOutlined className="text-blue-600 text-xl" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-lg font-semibold text-gray-800">Login to Account</h3>
                    <p className="text-gray-600 text-sm mt-1">
                      Access your existing merchant dashboard
                    </p>
                  </div>
                </div>
              </motion.button>

              {/* Onboard Option */}
              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(ROUTES.ONBOARDING)}
                className="w-full p-6 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-100 rounded-2xl hover:border-green-300 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center group-hover:bg-green-200 transition-colors">
                    <UserAddOutlined className="text-green-600 text-xl" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-lg font-semibold text-gray-800">Create New Account</h3>
                    <p className="text-gray-600 text-sm mt-1">
                      Start accepting payments in minutes
                    </p>
                  </div>
                </div>
              </motion.button>
            </div>

            {/* Benefits List */}
            <div className="w-full max-w-sm space-y-3 mb-8">
              <h4 className="font-semibold text-gray-700 text-center mb-4">
                Why Choose STB Wallets?
              </h4>
              
              {benefits.map((benefit, index) => (
                <motion.div
                  key={benefit.title}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 + 0.3 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                    {benefit.icon}
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-gray-800">{benefit.title}</div>
                    <div className="text-gray-600 text-xs">{benefit.description}</div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Footer */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="text-center w-full"
            >
              <div className="text-gray-500 text-sm mb-2">
                Need help? Contact our support team
              </div>
              <a 
                href="mailto:support@stbwallets.com" 
                className="text-blue-600 hover:text-blue-700 font-medium text-sm"
              >
                support@stbwallets.com
              </a>
              <div className="mt-4 text-gray-400 text-xs">
                By continuing, you agree to our Terms of Service and Privacy Policy
              </div>
            </motion.div>
          </motion.div>
        </Col>
      </Row>
    </div>
  );
};

export default LandingPage;