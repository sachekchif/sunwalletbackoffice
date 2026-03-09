import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiEye, FiLogOut } from "react-icons/fi";
import { Drawer, Dropdown } from "antd";
// import { getSidebarItems } from "../../router/Router";
import profile from "../../assets/images/black-ppl-img.jpg";
import NotificationButton from "./notifications";
import type { MenuProps } from "antd";

// interface SidebarItem {
//   name: string;
//   path: string;
// }

interface TopbarProps {
  onMenuClick: () => void;
}

interface UserData {
  id: string;
  email: string;
  name: string;
  role: string;
  avatar?: string;
  permissions: string[];
  lastLogin: string;
  token: string;
  refreshToken: string;
}

const Topbar: React.FC<TopbarProps> = ({ onMenuClick }) => {
  // const [searchQuery, setSearchQuery] = useState<string>("");
  // const [suggestions, setSuggestions] = useState<SidebarItem[]>([]);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  // const sidebarSections = getSidebarItems();
  // const pages: SidebarItem[] = sidebarSections.flatMap(
  //   (section) => section.items
  // );

  // Mock notifications
  const notifications = [
    {
      id: 1,
      message: "New transaction received: $500",
      time: "2025-09-17 10:30 AM",
    },
    { id: 2, message: "API call limit reached", time: "2025-09-17 10:25 AM" },
  ];

  // Get user data from session storage
  useEffect(() => {
    const fetchUserData = () => {
      try {
        const userString = sessionStorage.getItem("user");
        if (userString) {
          const parsedUser = JSON.parse(userString);
          setUserData(parsedUser);
        } else {
          // If no user in sessionStorage, check localStorage
          const localUserString = localStorage.getItem("user");
          if (localUserString) {
            const parsedUser = JSON.parse(localUserString);
            setUserData(parsedUser);
            // Also set in sessionStorage for consistency
            sessionStorage.setItem("user", localUserString);
          } else {
            // If no user found, redirect to login
            navigate("/login");
          }
        }
      } catch (error) {
        console.error("Error parsing user data:", error);
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [navigate]);

  // const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   const query = e.target.value.toLowerCase();
  //   setSearchQuery(query);
  //   if (query) {
  //     const filtered = pages.filter((page) =>
  //       page.name.toLowerCase().includes(query)
  //     );
  //     setSuggestions(filtered);
  //   } else {
  //     setSuggestions([]);
  //   }
  // };

  // const handleSuggestionClick = (path: string) => {
  //   navigate(path.startsWith("/") ? path : `/ ${ path } `);
  //   setSearchQuery("");
  //   setSuggestions([]);
  // };

  // const handleClearSearch = () => {
  //   setSearchQuery("");
  //   setSuggestions([]);
  // };

  const handleLogout = () => {
    // Clear user data from storage
    sessionStorage.removeItem("user");
    localStorage.removeItem("user");

    // Redirect to login page
    navigate("/login");
  };

  // Create profile menu items
  const profileMenuItems: MenuProps["items"] = [
    {
      key: "profile-header",
      label: (
        <div className="px-4 py-3 bg-linear-to-r from-gray-50 to-gray-100 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <img
                src={userData?.avatar || profile}
                alt="Profile"
                className="h-12 w-12 rounded-full border-2 border-white shadow-sm"
                onError={(e) => {
                  e.currentTarget.src = profile;
                }}
              />
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {userData?.name || "Admin User"}
              </p>
              <p className="text-xs text-gray-600 truncate">
                {userData?.email || "admin@example.com"}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Role: {userData?.role || "Administrator"}
              </p>
            </div>
          </div>
        </div>
      ),
      disabled: true,
      style: { cursor: "default", padding: 0, backgroundColor: "transparent" },
    },
    {
      type: "divider",
      style: { margin: "4px 0" },
    },
    {
      key: "view-profile",
      icon: <FiEye className="text-gray-600" />,
      label: "View Profile",
      onClick: () => navigate("/profile"),
    },
    // {
    //   key: "settings",
    //   icon: <FiSettings className="text-gray-600" />,
    //   label: "Settings",
    //   onClick: () => navigate("/settings"),
    // },
    {
      type: "divider",
      style: { margin: "4px 0" },
    },
    {
      key: "logout",
      icon: <FiLogOut className="text-red-500" />,
      label: <span className="text-red-600 font-medium">Sign out</span>,
      onClick: handleLogout,
    },
  ];

  // Show loading state
  if (loading) {
    return (
      <nav className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div>
                <div className="h-6 w-48 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-4 w-32 bg-gray-200 rounded animate-pulse mt-1"></div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="h-8 w-8 rounded-full bg-gray-200 animate-pulse"></div>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left side - Welcome message and admin info */}
          <div className="flex items-center space-x-4">
            <button
              onClick={onMenuClick}
              className="lg:hidden p-2 rounded-md hover:bg-gray-100 transition-colors"
              aria-label="Open menu"
            >
              <div className="w-6 h-0.5 bg-gray-600 mb-1"></div>
              <div className="w-6 h-0.5 bg-gray-600 mb-1"></div>
              <div className="w-6 h-0.5 bg-gray-600"></div>
            </button>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">
                Welcome {userData?.name?.split(" ")[0] || "Admin"},
              </h1>
              <p className="text-sm text-gray-600">
                Check out your dashboard activities
              </p>
            </div>
          </div>

          {/* Right side - Search, Notifications, Profile */}
          <div className="flex items-center space-x-4">
            {/* Search Bar - Optional, kept for future use */}
            {/* {false && ( // Set to false to hide search for now
              <div className="relative hidden md:block">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    className="w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                  <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  {searchQuery && (
                    <button
                      onClick={handleClearSearch}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <FiX className="h-4 w-4" />
                    </button>
                  )}
                </div>
                
                {suggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-64 overflow-y-auto">
                    {suggestions.map((item, index) => (
                      <button
                        key={index}
                        onClick={() => handleSuggestionClick(item.path)}
                        className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0"
                      >
                        <p className="text-sm font-medium text-gray-900">{item.name}</p>
                        <p className="text-xs text-gray-500 mt-1 truncate">{item.path}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )} */}

            {/* Notifications */}
            <NotificationButton />

            {/* Profile Dropdown */}
            <Dropdown
              menu={{ items: profileMenuItems }}
              trigger={["click"]}
              placement="bottomRight"
              overlayClassName="w-64"
            >
              <button
                className="flex items-center gap-2 focus:outline-none p-1 rounded-full hover:bg-gray-100 transition-colors"
                aria-label="User menu"
              >
                <img
                  src={userData?.avatar || profile}
                  alt="Profile"
                  className="h-8 w-8 rounded-full border-2 border-gray-200"
                  onError={(e) => {
                    e.currentTarget.src = profile;
                  }}
                />
                <span className="hidden md:inline text-sm font-medium text-gray-700">
                  {userData?.name?.split(" ")[0] || "Admin"}
                </span>
              </button>
            </Dropdown>
          </div>
        </div>
      </div>

      {/* Notifications Drawer - Keep this if NotificationButton doesn't have its own */}
      <Drawer
        title="Notifications"
        placement="right"
        onClose={() => setShowNotifications(false)}
        open={showNotifications}
        className="p-4"
        width={400}
      >
        {notifications.length > 0 ? (
          <div className="space-y-4">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                className="border-b border-gray-200 pb-3 last:border-b-0"
              >
                <p className="text-sm text-gray-800">{notif.message}</p>
                <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 text-center py-8">
            No notifications
          </p>
        )}
      </Drawer>
    </nav>
  );
};

export default Topbar;
