import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Row, Col } from "antd";
import { CheckCircleOutlined, RocketOutlined } from "@ant-design/icons";
import { ROUTES } from "../../router/Router";
import AuthLayout from "./AuthLayout";

const OnboardingSuccess = () => {
  const navigate = useNavigate();
  const orgName = localStorage.getItem('onboarding_org_name') || 'your organization';

  useEffect(() => {
    // Clear onboarding data after success
    const timer = setTimeout(() => {
      navigate(ROUTES.APP);
    }, 5000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="h-screen !bg-white overflow-hidden p-2">
      <Row className="h-full">
        {/* Left Side - Reusable AuthLayout */}
        <Col xs={0} md={14} className="h-full">
          <AuthLayout 
            title="Welcome to the STB Wallets Family!"
            subtitle={`${orgName} is now ready to start accepting payments and growing your business.`}
            showStats={true}
          />
        </Col>

        {/* Right Side - Success Message */}
        <Col xs={24} md={10} className="h-full !bg-white p-10 px-6 sm:px-16 overflow-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full h-full flex flex-col items-center justify-center text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="mb-6"
            >
              <div className="w-24 h-24 rounded-full bg-gradient-to-r from-green-400 to-blue-500 flex items-center justify-center mx-auto shadow-xl">
                <CheckCircleOutlined className="text-white text-4xl" />
              </div>
            </motion.div>

            <h1 className="text-3xl font-bold text-gray-900 mb-3">
              Account Created Successfully!
            </h1>
            
            <p className="text-gray-600 mb-8 max-w-md">
              Congratulations! Your merchant account for <span className="font-semibold text-green-600">{orgName}</span> is now active and ready to use.
            </p>

            <div className="space-y-4 mb-8 w-full max-w-sm">
              <div className="flex items-center gap-3 p-4 bg-green-50 rounded-xl">
                <RocketOutlined className="text-green-600 text-xl" />
                <div className="text-left">
                  <div className="font-semibold text-gray-800">Getting Started</div>
                  <div className="text-sm text-gray-600">Set up your first payment gateway</div>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="text-left">
                  <div className="font-semibold text-gray-800">Verify Bank Account</div>
                  <div className="text-sm text-gray-600">Add your settlement account</div>
                </div>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="w-full"
            >
              <button
                onClick={() => navigate(ROUTES.APP)}
                className="w-full py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-xl hover:shadow-lg transition-all font-semibold mb-4"
              >
                Go to Dashboard
              </button>
              
              <div className="text-gray-500 text-sm">
                Redirecting in 5 seconds...
              </div>
            </motion.div>
          </motion.div>
        </Col>
      </Row>
    </div>
  );
};

export default OnboardingSuccess;