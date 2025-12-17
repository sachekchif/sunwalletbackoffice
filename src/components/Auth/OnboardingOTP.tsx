import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Row, Col } from "antd";
import { AuthLayout } from "../../components/AuthLayout";
import { ROUTES } from "../../router";

const OnboardingOTP = () => {
  const navigate = useNavigate();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const otpString = otp.join("");
    
    try {
      // Simulate OTP verification
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (otpString === "123456") { // Replace with actual OTP check
        localStorage.setItem('otp_verified', 'true');
        navigate(ROUTES.ONBOARDING_CREATE_ACCOUNT);
      } else {
        setError("Invalid OTP code. Please try again.");
      }
    } catch (err) {
      setError("Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setLoading(true);
    try {
      // Call resend OTP API
      await new Promise(resolve => setTimeout(resolve, 500));
      // Show success message
    } finally {
      setLoading(false);
    }
  };

  const email = localStorage.getItem('onboarding_email') || 'your email';

  return (
    <div className="h-screen !bg-white overflow-hidden p-2">
      <Row className="h-full">
        {/* Left Side - Reusable AuthLayout */}
        <Col xs={0} md={14} className="h-full">
          <AuthLayout 
            title="Secure Your Account"
            subtitle="We've sent a verification code to ensure the security of your business account."
            showStats={false}
          />
        </Col>

        {/* Right Side - OTP Form */}
        <Col xs={24} md={10} className="h-full !bg-white p-10 px-6 sm:px-16 overflow-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full h-full flex !items-start !justify-center sm:justify-center flex-col"
          >
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Verify Your Email
              </h1>
              <p className="text-gray-600 mb-1">
                Enter the 6-digit code sent to
              </p>
              <p className="text-gray-800 font-semibold">{email}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 w-full">
              <div>
                <div className="flex justify-between gap-2 mb-4">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      className="w-full h-16 text-center text-2xl font-bold border-2 border-gray-300 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none"
                    />
                  ))}
                </div>
                
                {error && (
                  <p className="text-red-600 text-sm text-center">{error}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || otp.join("").length !== 6}
                className="w-full py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-xl hover:shadow-lg transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Verifying..." : "Verify & Continue"}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={loading}
                  className="text-green-600 hover:text-green-700 font-medium disabled:opacity-50"
                >
                  Didn't receive code? Resend OTP
                </button>
              </div>
            </form>

            <div className="w-full mt-8 pt-6 border-t border-gray-200">
              <p className="text-center text-gray-600 text-sm">
                Need help?{" "}
                <a href="mailto:support@stbwallets.com" className="text-blue-600 hover:underline">
                  Contact Support
                </a>
              </p>
            </div>
          </motion.div>
        </Col>
      </Row>
    </div>
  );
};

export default OnboardingOTP;