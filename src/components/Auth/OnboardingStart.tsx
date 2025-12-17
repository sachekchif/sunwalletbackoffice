import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Row, Col } from "antd";
import { ROUTES } from "../../router/Router";
import AuthLayout from "./AuthLayout";

interface FormData {
  organizationName: string;
  email: string;
}

const OnboardingStart = () => {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>();

  const onSubmit = (data: FormData) => {
    localStorage.setItem('onboarding_email', data.email);
    localStorage.setItem('onboarding_org_name', data.organizationName);
    
    // Call API to send OTP
    // TODO: Implement API call
    
    navigate(ROUTES.ONBOARDING_OTP);
  };

  return (
    <div className="h-screen !bg-white overflow-hidden p-2">
      <Row className="h-full">
        {/* Left Side - Reusable AuthLayout */}
        <Col xs={0} md={14} className="h-full">
          <AuthLayout 
            title="Start Your Journey to Smarter Payments"
            subtitle="Join thousands of Nigerian merchants who are growing their businesses with our powerful payment platform."
            showStats={true}
          />
        </Col>

        {/* Right Side - Onboarding Form */}
        <Col xs={24} md={10} className="h-full !bg-white p-10 px-6 sm:px-16 overflow-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full h-full flex !items-start !justify-center sm:justify-center flex-col"
          >
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Let's Get Started
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Tell us about your organization
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 w-full">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Organization Name *
                </label>
                <input
                  type="text"
                  placeholder="Enter your organization name"
                  {...register("organizationName", {
                    required: "Organization name is required",
                    minLength: {
                      value: 2,
                      message: "Organization name must be at least 2 characters"
                    }
                  })}
                  className={`w-full px-4 py-3 border ${
                    errors.organizationName 
                      ? "border-red-500 dark:border-red-400" 
                      : "border-gray-300 dark:border-gray-600"
                  } rounded-xl bg-white dark:bg-gray-800 placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-500 text-gray-900 dark:text-white transition-all`}
                />
                {errors.organizationName && (
                  <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                    {errors.organizationName.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Business Email *
                </label>
                <input
                  type="email"
                  placeholder="you@organization.com"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address"
                    }
                  })}
                  className={`w-full px-4 py-3 border ${
                    errors.email 
                      ? "border-red-500 dark:border-red-400" 
                      : "border-gray-300 dark:border-gray-600"
                  } rounded-xl bg-white dark:bg-gray-800 placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-500 text-gray-900 dark:text-white transition-all`}
                />
                {errors.email && (
                  <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                    {errors.email.message}
                  </p>
                )}
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  We'll send a verification code to this email
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-xl hover:shadow-lg transition-all font-semibold"
              >
                Continue
              </button>
            </form>

            <div className="w-full mt-8 pt-6 border-t border-gray-200">
              <p className="text-center text-gray-600 text-sm">
                Already have an account?{' '}
                <button
                  onClick={() => navigate(ROUTES.LOGIN)}
                  className="text-blue-600 font-semibold hover:underline"
                >
                  Sign in here
                </button>
              </p>
            </div>
          </motion.div>
        </Col>
      </Row>
    </div>
  );
};

export default OnboardingStart;