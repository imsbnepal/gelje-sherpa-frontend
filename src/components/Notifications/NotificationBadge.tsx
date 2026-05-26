// src/components/Notifications/NotificationBadge.tsx
import React from "react";
import { Bell } from "lucide-react";

interface NotificationBadgeProps {
  count: number;
  onClick: () => void;
  isOpen: boolean;
  onClose?: () => void;
  className?: string;
}

export const NotificationBadge: React.FC<NotificationBadgeProps> = ({
  count,
  onClick,
  isOpen,
  className = "",
}) => {
  // Debug logging
  return (
    <button
      onClick={onClick}
      className={`
        relative p-2 rounded-full transition-all duration-200 ease-in-out
        hover:bg-gray-100 dark:hover:bg-gray-800
        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
        ${isOpen ? "bg-gray-100 dark:bg-gray-800" : ""}
        ${className}
      `}
      aria-label={`Notifications ${count > 0 ? `(${count} unread)` : ""}`}
    >
      <Bell
        size={20}
        className={`
          text-gray-600 dark:text-gray-300 transition-colors duration-200
          ${isOpen ? "text-blue-600 dark:text-blue-400" : ""}
        `}
      />

      {count > 0 && (
        <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center">
          <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex items-center justify-center h-5 w-5 text-xs font-bold text-white bg-red-500 rounded-full min-w-[20px]">
            {count > 99 ? "99+" : count}
          </span>
        </span>
      )}
    </button>
  );
};
