import React from "react";
import logo from "../assets/images/new_logo.png";

interface LoaderProps {
  size?: 'sm' | 'md' | 'lg';
}

const Loader: React.FC<LoaderProps> = ({ size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-24 h-24',
  };

  return (
    <div className="loader-container flex items-center justify-center h-screen !bg-white">
      <div className={`loader-wrapper relative ${sizeClasses[size]}`}>
        {/* Inner pulse (contracting) - light green */}
        <div className="loader-pulse-inner absolute inset-0 rounded-full bg-green-300 opacity-75 animate-ping" />
        
        {/* Outer pulse (expanding) - lighter green */}
        <div className="loader-pulse-outer absolute inset-0 rounded-full bg-green-200 opacity-75 animate-pulse" />
        
        {/* Logo */}
        <img 
          src={logo}
          alt="Loading"
          className="loader-logo absolute inset-0 w-full h-full object-contain  p-2"
        />
      </div>
    </div>
  );
};

export default Loader;