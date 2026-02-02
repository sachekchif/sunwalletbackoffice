import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaEnvelope,
  FaEye,
  FaEyeSlash,
  FaCheck,
  FaExclamationTriangle,
  FaTimes,
} from "react-icons/fa";
import logo from "../../assets/images/new_logo.png";
import logoOne from "../../assets/images/sun.png";
import { useLoginMutation } from "../../store/authApi";

const LoginPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState({ email: false, password: false });
  const [loginStatus, setLoginStatus] = useState<"idle" | "success" | "error">(
    "idle",
  );
  const [statusMessage, setStatusMessage] = useState("");

  // Use the RTK Query login mutation
  const [login, { isLoading, error: apiError }] = useLoginMutation();

  // Check if user is already logged in
  useEffect(() => {
    const user = JSON.parse(sessionStorage.getItem("user") || "null");
    if (user) {
      navigate("/");
    }
  }, [navigate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginStatus("idle");
    setStatusMessage("");

    // Basic validation
    if (!formData.email || !formData.password) {
      setStatusMessage("Please fill in all fields");
      setLoginStatus("error");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setStatusMessage("Please enter a valid email address");
      setLoginStatus("error");
      return;
    }

    // Password validation
    if (formData.password.length < 6) {
      setStatusMessage("Password must be at least 6 characters long");
      setLoginStatus("error");
      return;
    }

    // Set loading state
    setLoginStatus("idle");
    setStatusMessage("Verifying credentials...");

    try {
      const credentials = {
        email: formData.email,
        password: formData.password,
      };

      const result = await login(credentials).unwrap();

      console.log("API Response:", result);

      // Check if login was successful based on statuscode
      if (result.statuscode === "00") {
        // Login successful
        console.log("Login successful:", result);

        // Store user data in sessionStorage
        const userData = {
          staffId: result.staffId,
          staffName: result.staffName,
          role: result.role,
          department: result.department,
          branch: result.branch,
          status: result.status,
          email: formData.email,
        };

        sessionStorage.setItem("user", JSON.stringify(userData));

        // Generate a simple token for session management
        const token = `auth-token-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        sessionStorage.setItem("token", token);

        // Store in localStorage if rememberMe is checked
        if (formData.rememberMe) {
          localStorage.setItem("user", JSON.stringify(userData));
          localStorage.setItem("token", token);
        }

        // Show success state
        setLoginStatus("success");
        setStatusMessage(
          "Login successful! Welcome " +
            result.staffName +
            ". Redirecting to dashboard...",
        );

        // Wait a moment to show success message, then redirect
        setTimeout(() => {
          navigate("/");
        }, 1500);
      } else {
        // Login failed based on statuscode
        throw new Error(
          result.statusmessage || "Login failed. Please try again.",
        );
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error("Login failed:", err);

      let errorMessage = "Login failed. Please try again.";

      if (err?.data?.statusmessage) {
        errorMessage = err.data.statusmessage;
      } else if (err?.data?.message) {
        errorMessage = err.data.message;
      } else if (err?.message) {
        errorMessage = err.message;
      } else if (err?.data?.error) {
        errorMessage = err.data.error;
      } else if (err?.status === "FETCH_ERROR") {
        errorMessage = "Network error. Please check your connection.";
      } else if (err?.originalStatus === 401) {
        errorMessage =
          "Invalid credentials. Please check your email and password.";
      } else if (err?.originalStatus === 500) {
        errorMessage = "Server error. Please try again later.";
      }

      setLoginStatus("error");
      setStatusMessage(errorMessage);
    }
  };

  const handleFocus = (field: string) => {
    setIsFocused((prev) => ({ ...prev, [field]: true }));
  };

  const handleBlur = (field: string) => {
    setIsFocused((prev) => ({ ...prev, [field]: false }));
  };

  // Function to close the modal
  const closeModal = () => {
    setLoginStatus("idle");
    setStatusMessage("");
  };

  // Loader component with success/error states
  const Loader = () => {
    const getLoaderConfig = () => {
      switch (loginStatus) {
        case "success":
          return {
            icon: (
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center">
                <FaCheck className="w-10 h-10 text-emerald-600 animate-scale-up" />
              </div>
            ),
            title: "Login Successful!",
            description: statusMessage,
            progressColor: "bg-emerald-500",
            showProgress: false,
            showCloseButton: false,
          };
        case "error":
          return {
            icon: (
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
                <FaExclamationTriangle className="w-10 h-10 text-red-600 animate-scale-up" />
              </div>
            ),
            title: "Login Failed",
            description: statusMessage,
            progressColor: "bg-red-500",
            showProgress: false,
            showCloseButton: true,
          };
        default:
          return {
            icon: (
              <div className="relative">
                <div className="w-20 h-20 border-4 border-emerald-100 rounded-full"></div>
                <div className="w-20 h-20 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
              </div>
            ),
            title: "Signing you in",
            description:
              statusMessage ||
              "Please wait while we verify your credentials...",
            progressColor: "bg-emerald-500",
            showProgress: false,
            showCloseButton: true,
          };
      }
    };

    const config = getLoaderConfig();

    if (!statusMessage && !isLoading) return null;

    return (
      <div className="fixed inset-0 bg-black/20 bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white p-8 rounded-2xl shadow-2xl flex flex-col items-center space-y-6 min-w-[350px] relative">
          {config.showCloseButton && (
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close"
            >
              <FaTimes className="w-5 h-5" />
            </button>
          )}

          {config.icon}

          <div className="text-center">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              {config.title}
            </h3>
            <p className="text-gray-600 text-sm max-w-xs">
              {config.description}
            </p>
          </div>

          {config.showProgress && (
            <div className="w-64 bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className={`${config.progressColor} h-2 rounded-full animate-progress`}
                style={{ animationDuration: "2s" }}
              />
            </div>
          )}

          {loginStatus === "error" && (
            <div className="flex gap-3 mt-4">
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
              >
                Close
              </button>
              <button
                onClick={() => {
                  closeModal();
                  document
                    .querySelector<HTMLInputElement>('input[name="email"]')
                    ?.focus();
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {(isLoading || loginStatus !== "idle") && <Loader />}

      <div className="min-h-screen right-side-login flex overflow-hidden bg-gradient-to-br from-emerald-600 to-green-700">
        <div className="w-full lg:w-[55%] bg-white flex items-center justify-center p-6 rounded-r-lg">
          <div className="max-w-xl w-full">
            <div className="mb-12">
              <img src={logoOne} alt="" className="w-25 mb-5" />
              <h1 className="text-4xl font-normal text-gray-900 mb-2">
                Welcome Back, Please Login
              </h1>
              <p className="text-gray-600 text-sm">
                Enter the correct login details in the fields below
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-12">
              <div className="relative">
                <div className="relative">
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    onFocus={() => handleFocus("email")}
                    onBlur={() => handleBlur("email")}
                    className="w-full bg-transparent border-0 border-b border-gray-300 py-3 px-0 text-sm focus:outline-none focus:ring-0 focus:border-green-600 transition-all duration-300 peer"
                    placeholder=" "
                    disabled={isLoading}
                  />
                  <label
                    className={`absolute left-0 transition-all duration-300 ${
                      isFocused.email || formData.email
                        ? "-top-3.5 text-sm text-green-900 font-medium"
                        : "top-3 text-gray-500 text-sm"
                    } peer-focus:-top-3.5 peer-focus:text-xs peer-focus:text-green-900 peer-focus:font-medium`}
                  >
                    Email Address
                  </label>
                  <FaEnvelope
                    className={`absolute right-0 top-1/2 transform -translate-y-1/2 text-sm transition-all duration-300 ${
                      isFocused.email ? "text-green-900" : "text-gray-400"
                    }`}
                  />
                </div>
                <div
                  className={`h-0.2 bg-gradient-to-r from-green-600 to-transparent transition-all duration-300 ${
                    isFocused.email ? "w-full opacity-100" : "w-0 opacity-0"
                  }`}
                />
              </div>

              <div className="relative">
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    onFocus={() => handleFocus("password")}
                    onBlur={() => handleBlur("password")}
                    className="w-full bg-transparent border-0 border-b border-gray-300 py-3 px-0 text-sm focus:outline-none focus:ring-0 focus:border-green-900 transition-all duration-300 peer pr-10"
                    placeholder=" "
                    disabled={isLoading}
                  />
                  <label
                    className={`absolute left-0 transition-all duration-300 ${
                      isFocused.password || formData.password
                        ? "-top-3.5 text-sm text-green-900 font-medium"
                        : "top-3 text-gray-500 text-sm"
                    } peer-focus:-top-3.5 peer-focus:text-xs peer-focus:text-green-900 peer-focus:font-medium`}
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-0 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-green-900 transition-colors text-sm"
                    disabled={isLoading}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                <div
                  className={`h-0.2 bg-gradient-to-r from-green-900 to-transparent transition-all duration-300 ${
                    isFocused.password ? "w-full opacity-100" : "w-0 opacity-0"
                  }`}
                />
              </div>

              {/* Show API error message */}
              {apiError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm flex items-start gap-2">
                  <FaExclamationTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {("data" in apiError &&
                      (apiError.data as any)?.statusmessage) ||
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      ("data" in apiError && (apiError.data as any)?.message) ||
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      ("data" in apiError && (apiError.data as any)?.error) ||
                      "Login failed. Please try again."}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                    disabled={isLoading}
                  />
                  <span className="text-sm text-gray-700">Remember me</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className={`w-full bg-green-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md transition-all duration-300 text-sm mt-6 flex items-center justify-center ${
                  isLoading
                    ? "opacity-70 cursor-not-allowed"
                    : "hover:shadow-lg active:translate-y-0 hover:bg-green-800"
                }`}
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                    Signing in...
                  </>
                ) : (
                  "Sign In to Dashboard"
                )}
              </button>
            </form>
          </div>
        </div>

        <div className="hidden sm:flex justify-center items-center w-[45%] h-screen p-5">
          <div className="flex justify-center items-center mb-3 h-full">
            <img src={logo} alt="" className="form-logo" />
          </div>
        </div>
      </div>

      <style>{`
        @keyframes scale-up {
          0% {
            transform: scale(0);
          }
          70% {
            transform: scale(1.2);
          }
          100% {
            transform: scale(1);
          }
        }
        
        @keyframes progress {
          0% {
            width: 0%;
          }
          100% {
            width: 100%;
          }
        }
        
        .animate-scale-up {
          animation: scale-up 0.5s ease-out forwards;
        }
        
        .animate-progress {
          animation: progress 2s linear forwards;
        }
      `}</style>
    </>
  );
};

export default LoginPage;
