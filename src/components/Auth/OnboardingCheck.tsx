// components/OnboardingCheck.tsx
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { checkAuthStatus, ROUTES } from '../../router/Router';

const OnboardingCheck = () => {
  const location = useLocation();
  const [isChecking, setIsChecking] = useState(true);
  const [shouldRedirect, setShouldRedirect] = useState<string | null>(null);

  useEffect(() => {
    const checkOnboardingStatus = () => {
      const { authToken, onboarded } = checkAuthStatus();
      
      // If user is already authenticated and onboarded, redirect to app
      if (authToken && onboarded) {
        setShouldRedirect(ROUTES.APP);
        setIsChecking(false);
        return;
      }

      // If user is not authenticated, redirect to landing page
      if (!authToken) {
        setShouldRedirect(ROUTES.HOME);
        setIsChecking(false);
        return;
      }

      // Check localStorage for onboarding progress
      const savedEmail = localStorage.getItem('onboarding_email');
      const otpVerified = localStorage.getItem('otp_verified');
      
      // If user has completed OTP, redirect to create account
      if (otpVerified === 'true' && location.pathname !== ROUTES.ONBOARDING_CREATE_ACCOUNT) {
        setShouldRedirect(ROUTES.ONBOARDING_CREATE_ACCOUNT);
        setIsChecking(false);
        return;
      }
      
      // If user has started onboarding (saved email) but not verified OTP, redirect to OTP
      if (savedEmail && !otpVerified && location.pathname === ROUTES.ONBOARDING) {
        setShouldRedirect(ROUTES.ONBOARDING_OTP);
        setIsChecking(false);
        return;
      }

      setIsChecking(false);
    };

    checkOnboardingStatus();
  }, [location.pathname]);

  if (isChecking) {
    return <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>;
  }

  if (shouldRedirect) {
    return <Navigate to={shouldRedirect} replace />;
  }

  return <Outlet />;
};

export default OnboardingCheck;