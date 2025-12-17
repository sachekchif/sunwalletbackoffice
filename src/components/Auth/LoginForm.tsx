import { useState } from "react";
import { useForm } from "react-hook-form";
import { notification, Row, Col } from "antd";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  LoginForm,
  FlipLogo,
  OtpVerification
} from "../../components/Login";
import AuthLayout from "./AuthLayout";

export interface LoginFormValues {
  email: string;
  password: string;
}

type AuthState = {
  step: 'login' | 'otp';
  email?: string;
};

type UserData = {
  email: string;
  password: string;
  loginTime: string;
  verifiedAt?: string;
};

const LoginPage = () => {
  const navigate = useNavigate();
  const [api, contextHolder] = notification.useNotification();
  const [authState, setAuthState] = useState<AuthState>({ step: 'login' });
  const [loading, setLoading] = useState(false);
  const [otpError, setOtpError] = useState<string>();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const storeUserData = (email: string, password: string): void => {
    const userData: UserData = {
      email,
      password,
      loginTime: new Date().toISOString()
    };
    sessionStorage.setItem("user", JSON.stringify(userData));
  };

  const handleLogin = async (data: LoginFormValues) => {
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      storeUserData(data.email, data.password);
      
      setAuthState({
        step: 'otp',
        email: data.email
      });
      
      api.success({
        message: "OTP Sent",
        description: "We've sent a verification code to your email",
        placement: "topRight",
      });
    } catch (error) {
      api.error({
        message: "Login Failed",
        description: error instanceof Error ? error.message : "Invalid credentials",
        placement: "topRight",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerify = async (otp: string) => {
    setLoading(true);
    setOtpError(undefined);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      
      if (otp !== "1234") {
        throw new Error("Invalid OTP code");
      }
      
      const storedUser = sessionStorage.getItem("user");
      if (!storedUser) {
        throw new Error("Session expired. Please login again.");
      }
      
      const userData: UserData = JSON.parse(storedUser);
      const finalUserData = {
        ...userData,
        verifiedAt: new Date().toISOString()
      };
      
      sessionStorage.setItem("user", JSON.stringify(finalUserData));
      
      notification.success({
        message: "Welcome Back!",
        description: "Your business dashboard is ready",
        placement: "topRight",
      });
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      navigate("/app");
    } catch (error) {
      setOtpError(error instanceof Error ? error.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      api.success({
        message: "OTP Resent",
        description: "A new code has been sent to your email",
        placement: "topRight",
      });
    } catch (error) {
      api.error({
        message: "Failed to resend",
        description: "Please try again later",
        placement: "topRight",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = handleSubmit(handleLogin);

  return (
    <div className="h-screen !bg-white overflow-hidden p-2">
      {contextHolder}

      <Row className="h-full">
        {/* Left Side - Reusable AuthLayout */}
        <Col xs={0} md={14} className="h-full">
          <AuthLayout 
            title="Grow Your Business with Smart Payments"
            subtitle="Accept payments, manage customers, and track revenue—all in one powerful dashboard designed for Nigerian merchants who mean business."
            showStats={true}
          />
        </Col>

        {/* Right Side - Auth Forms */}
        <Col xs={24} md={10} className="h-full !bg-white p-10 px-6 sm:px-16 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={authState.step}
              className="w-full h-full flex !items-start !justify-center sm:justify-center flex-col"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex flex-col items-center my-5 gap-3">
                <FlipLogo />
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-center"
                >
                  <h2 className="text-2xl font-bold text-gray-800">
                    {authState.step === 'login' ? 'Welcome Back' : 'Verify Your Account'}
                  </h2>
                  <p className="text-gray-600 text-sm mt-1">
                    {authState.step === 'login' 
                      ? 'Access your merchant dashboard' 
                      : `Enter the code sent to ${authState.email}`}
                  </p>
                </motion.div>
              </div>

              {authState.step === 'login' ? (
                <LoginForm
                  control={control}
                  errors={errors}
                  loading={loading}
                  onSubmit={handleFormSubmit}
                  handleSubmit={handleSubmit}
                />
              ) : (
                <OtpVerification
                  email={authState.email || ''}
                  onVerify={handleOtpVerify}
                  onResend={handleResendOtp}
                  loading={loading}
                  error={otpError}
                />
              )}

              {/* Extra merchant-focused links */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="w-full mt-8 pt-6 border-t border-gray-200"
              >
                <div className="text-center space-y-3">
                  <div className="text-gray-600 text-sm">
                    New to STB Wallets?{' '}
                    <button
                      onClick={() => navigate('/onboarding')}
                      className="text-green-600 font-semibold hover:text-green-700 hover:underline"
                    >
                      Create merchant account
                    </button>
                  </div>
                  <div className="text-gray-500 text-xs">
                    Need help? Contact support: support@stbwallets.com
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </Col>
      </Row>
    </div>
  );
};

export default LoginPage;