import { Navigate, useLocation } from "react-router-dom";
import { isAuthenticated } from "./auth";
import type { ReactNode } from "react";

interface ProtectedRoutesProps {
  children: ReactNode;
}

const ProtectedRoutes = ({ children }: ProtectedRoutesProps) => {
  const location = useLocation();
  
  const authStatus = isAuthenticated();

  if (!authStatus) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoutes;