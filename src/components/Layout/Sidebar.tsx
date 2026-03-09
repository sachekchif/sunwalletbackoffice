import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { FiX } from "react-icons/fi";
import logo from "../../assets/images/sun.png";
import {
  getSidebarItems,
  type SidebarItem,
  type SidebarSection,
} from "../../router/Router";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const [isCollapsed] = useState(false);
  const location = useLocation();
  const sidebarSections: SidebarSection[] = getSidebarItems();

  // Check if current path is under merchants route (for active state)
  const isMerchantsActive = () => {
    return location.pathname.startsWith("/merchants/");
  };

  return (
    <aside
      className={`fixed border-r border-gray-200 inset-y-0 left-0 z-30 bg-white px-4 py-3 transform ${isOpen ? "translate-x-0" : "-translate-x-full"
        } ${isCollapsed ? "w-24" : "w-64"
        } lg:translate-x-0 lg:static lg:inset-0 transition-all duration-300 ease-in-out flex flex-col`}
    >
      {/* Header */}
      <div
        className={`flex items-center mb-6 ${isCollapsed ? "justify-center" : ""}`}
      >
        <img
          src={logo}
          alt="Merchant Wallet Logo"
          className="h-6 w-6 rounded-full bg-white transition-all duration-300"
        />
        {!isCollapsed && (
          <span className="text-md text-gray-800 font-bold whitespace-nowrap ml-4">
            SUNWallet Back Office
          </span>
        )}
        <button
          onClick={onClose}
          className="lg:hidden ml-auto p-2 rounded-md hover:bg-gray-100 transition-colors"
          aria-label="Close menu"
        >
          <FiX className="text-xl text-gray-600" />
        </button>
      </div>

      {/* Navigation - Scrollable */}
      <nav className="flex-1 overflow-y-auto">
        {sidebarSections.map((section) => (
          <div key={section.section}>
            {/* Section Title - Hide when collapsed */}
            {!isCollapsed && section.section && (
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 py-2">
                {section.section}
              </h3>
            )}
            <ul className="space-y-2">
              {section.items.map((item: SidebarItem) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) => {
                      // Special handling for dashboard route (which should also be active for merchant details)
                      const isDashboardRoute = item.path === "/";
                      const shouldBeActive = isDashboardRoute
                        ? isActive || isMerchantsActive()
                        : isActive;

                      return `flex items-center transition-colors duration-200 ${shouldBeActive
                        ? "bg-green-800 text-white"
                        : isCollapsed
                          ? "bg-white text-black"
                          : "text-black hover:bg-gray-100"
                        } ${isCollapsed
                          ? "justify-center rounded-full w-10 h-10 mx-auto"
                          : "p-2 rounded-md"
                        }`;
                    }}
                    aria-label={item.name}
                    onClick={onClose}
                  >
                    {({ isActive }) => {
                      // Special handling for dashboard route
                      const isDashboardRoute = item.path === "/";
                      const shouldBeActive = isDashboardRoute
                        ? isActive || isMerchantsActive()
                        : isActive;

                      return (
                        <>
                          <div
                            className={`flex items-center justify-center ${isCollapsed ? "text-sm" : ""
                              }`}
                          >
                            {shouldBeActive ? item.activeIcon : item.icon}
                          </div>
                          {!isCollapsed && (
                            <span className="ml-3 whitespace-nowrap text-[13px] font-medium">
                              {item.name}
                            </span>
                          )}
                        </>
                      );
                    }}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer with Logout and Collapse Button */}
      {/* <div className={`mt-auto border-t border-gray-300 pt-4 gap-2 w-full ${
        isCollapsed ? 'flex flex-col items-center' : 'flex'
      }`}>
        <button
          onClick={onLogout}
          className={`flex items-center transition-colors duration-200 hover:bg-gray-100 ${
            isCollapsed 
              ? ' text-black justify-center rounded-full w-10 h-10' 
              : 'text-black p-2 rounded-md w-full'
          }`}
          aria-label="Logout"
        >
          <FiLogOut className={`${isCollapsed ? 'text-xl' : 'h-5 w-5'}`} />
          {!isCollapsed && <span className="ml-3 whitespace-nowrap text-xs font-medium">Logout</span>}
        </button>
        <button
          onClick={toggleSidebar}
          className={`flex items-center transition-colors duration-200 hover:bg-gray-100 ${
            isCollapsed 
              ? ' text-black justify-center rounded-full w-10 h-10 mt-2' 
              : 'text-black p-2 rounded-full'
          }`}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? (
            <FiChevronsRight className="text-xl" />
          ) : (
            <FiChevronsLeft className="h-5 w-5" />
          )}
        </button>
      </div> */}
    </aside>
  );
};

export default Sidebar;
