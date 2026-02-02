import React, { useState, useRef, useEffect } from "react";
import {
  FiBell,
  FiSettings,
  FiUser,
  FiCheck,
  FiChevronDown,
} from "react-icons/fi";
import { MdMarkEmailRead } from "react-icons/md";

interface Notification {
  id: number;
  title: string;
  description: string;
  time: string;
  read: boolean;
  archived: boolean;
}

const NotificationButton: React.FC = () => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: 1,
      title: "New Message",
      description: "You received a message from John Doe",
      time: "10 minutes ago",
      read: false,
      archived: false,
    },
    {
      id: 2,
      title: "Meeting Reminder",
      description: "Project discussion scheduled for 2 PM today",
      time: "30 minutes ago",
      read: false,
      archived: false,
    },
    {
      id: 3,
      title: "Subscription Alert",
      description: "Your subscription will expire in 3 days",
      time: "1 hour ago",
      read: false,
      archived: false,
    },
    {
      id: 4,
      title: "Payment Confirmation",
      description: "Payment received successfully for your recent purchase",
      time: "2 hours ago",
      read: true,
      archived: false,
    },
    {
      id: 5,
      title: "Feature Update",
      description: "New feature update is now available for your account",
      time: "5 hours ago",
      read: true,
      archived: false,
    },
  ]);
  const [currentTab, setCurrentTab] = useState<"all" | "unread">("all");
  const [expandedNotifications, setExpandedNotifications] = useState<
    Set<number>
  >(new Set());

  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const hasUnread = notifications.some((n) => !n.read && !n.archived);
  const unreadCount = notifications.filter(
    (n) => !n.read && !n.archived,
  ).length;

  const filteredNotifications = notifications.filter(
    (n) => !n.archived && (currentTab === "all" || !n.read),
  );

  const markAsRead = (id: number) => {
    setNotifications(
      notifications.map((notif) =>
        notif.id === id ? { ...notif, read: true } : notif,
      ),
    );
    // Close the actions panel when marking as read
    setExpandedNotifications((prev) => {
      const newSet = new Set(prev);
      newSet.delete(id);
      return newSet;
    });
  };

  const archive = (id: number) => {
    setNotifications(
      notifications.map((notif) =>
        notif.id === id ? { ...notif, archived: true } : notif,
      ),
    );
    // Close the actions panel when archiving
    setExpandedNotifications((prev) => {
      const newSet = new Set(prev);
      newSet.delete(id);
      return newSet;
    });
  };

  const markAllAsRead = () => {
    setNotifications(
      notifications.map((notif) =>
        !notif.archived ? { ...notif, read: true } : notif,
      ),
    );
  };

  const toggleNotificationActions = (id: number) => {
    setExpandedNotifications((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setShowNotifications(false);
        setExpandedNotifications(new Set());
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="relative">
        <button
          ref={buttonRef}
          className="relative p-2 hover:bg-gray-300 rounded-full focus:outline-none"
          aria-label="Notifications"
          onClick={() => setShowNotifications(!showNotifications)}
        >
          <FiBell className="h-6 w-6 text-gray-600" />
          {hasUnread && (
            <span className="absolute bottom-2 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
          )}
        </button>

        {showNotifications && (
          <div
            ref={dropdownRef}
            className="absolute top-full -right-10 mt-2 w-96 bg-white shadow-xl rounded-lg overflow-hidden z-50 border border-gray-200"
          >
            <div className="bg-gray-50">
              <div className="p-4 flex justify-between items-center inset-shadow-lg">
                <span className="font-semibold text-lg">Notifications</span>
                {hasUnread && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs underline flex items-center gap-1 hover:text-gray-800"
                  >
                    <MdMarkEmailRead size={18} /> Mark as read
                  </button>
                )}
              </div>

              <div className="flex items-center px-4">
                <div className="flex space-x-4">
                  <button
                    onClick={() => setCurrentTab("all")}
                    className={`text-sm font-medium pb-1 transition-colors ${
                      currentTab === "all"
                        ? "text-black border-b-2 border-black"
                        : "text-gray-600 hover:text-gray-800"
                    }`}
                  >
                    All notifications
                  </button>
                  <button
                    onClick={() => setCurrentTab("unread")}
                    className={`text-sm font-medium pb-1 transition-colors ${
                      currentTab === "unread"
                        ? "text-black border-b-2 border-black"
                        : "text-gray-600 hover:text-gray-800"
                    }`}
                  >
                    Unread{" "}
                    <span
                      className={`rounded-sm text-xs px-1 ml-1 ${
                        currentTab === "unread"
                          ? "bg-red-600 text-white"
                          : "bg-red-400 text-white"
                      }`}
                    >
                      {unreadCount}
                    </span>
                  </button>
                </div>
                <button className="ml-auto text-gray-600 hover:text-gray-800 transition-colors">
                  <FiSettings className="h-4 w-4" />
                </button>
              </div>
            </div>

            <ul className="max-h-80 overflow-y-auto custom-scrollbar">
              {filteredNotifications.length > 0 ? (
                filteredNotifications.map((notif) => (
                  <li
                    key={notif.id}
                    className="px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0"
                    onClick={() => toggleNotificationActions(notif.id)}
                  >
                    <div className="flex items-start space-x-3 relative">
                      {/* Profile Avatar */}
                      <div className="flex-shrink-0 mt-1">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            !notif.read ? "bg-green-500" : "bg-gray-300"
                          }`}
                        >
                          <FiUser
                            className={`h-4 w-4 ${
                              !notif.read ? "text-white" : "text-gray-500"
                            }`}
                          />
                        </div>
                      </div>

                      {/* Notification Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                          {/* Title */}
                          <h3
                            className={`text-sm font-medium truncate ${
                              !notif.read ? "text-gray-900" : "text-gray-700"
                            }`}
                          >
                            {notif.title}
                          </h3>

                          {/* Time */}
                          <span className="text-xs text-gray-400 ml-2 flex-shrink-0">
                            {notif.time}
                          </span>
                        </div>

                        {/* Description */}
                        <p className="text-xs text-gray-500 leading-tight mt-1">
                          {notif.description}
                        </p>

                        {/* Unread indicator */}
                        {!notif.read && (
                          <div className="mt-2 flex items-center">
                            <div className="w-2 h-2 bg-red-500 rounded-full mr-1"></div>
                            <span className="text-xs text-red-500">Unread</span>
                          </div>
                        )}
                      </div>

                      {/* Expand/Collapse Indicator */}
                      <div className="flex-shrink-0 ml-2 mt-1">
                        <FiChevronDown
                          className={`h-4 w-4 text-gray-700 transition-transform duration-200 ${
                            expandedNotifications.has(notif.id)
                              ? "rotate-180"
                              : ""
                          }`}
                        />
                      </div>
                    </div>

                    {/* Actions Panel */}
                    {expandedNotifications.has(notif.id) && (
                      <div className="mt-3 pt-3 border-t border-gray-200 animate-slideDown">
                        <div className="flex justify-end space-x-2">
                          {!notif.read && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                markAsRead(notif.id);
                              }}
                              className="bg-green-600 text-white px-3 py-1.5 rounded-md text-sm hover:bg-green-700 transition-colors flex items-center gap-1 shadow-sm"
                            >
                              <FiCheck className="h-3 w-3" />
                              Mark as read
                            </button>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              archive(notif.id);
                            }}
                            className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-md text-sm hover:bg-gray-200 transition-colors flex items-center gap-1 border border-gray-200 shadow-sm"
                          >
                            <svg
                              className="h-3 w-3"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                            Archive
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                ))
              ) : (
                <li className="p-8 text-center">
                  <p className="text-sm text-gray-500">No notifications</p>
                </li>
              )}
            </ul>
          </div>
        )}
      </div>

      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slideDown {
          animation: slideDown 0.2s ease-out;
        }
        
        /* Custom scrollbar styles */
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: #000000 #f1f1f1;
        }
        
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #000000;
          border-radius: 2px;
        }
      `}</style>
    </div>
  );
};

export default NotificationButton;
