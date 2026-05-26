import React from "react";
import {
  Trash2,
  User,
  Heart,
  MessageCircle,
  BookOpen,
  Users,
  TreeDeciduous,
  DollarSign,
  Calendar,
  Lock,
  Eye,
  EyeOff,
  ShieldAlert,
} from "lucide-react";
import { NotificationResponse, Component } from "@/types/notification";
import { useNotificationNavigation } from "@/hooks/useNotification";

interface NotificationItemProps {
  notification: NotificationResponse;
  onDelete: (id: string) => void;
  onMarkAsRead?: (ids: string[]) => void;
  onClose?: () => void;
  onViewPolicyViolation?: (postId: string) => void;
}

const POLICY_VIOLATION_TITLE = "Policy Violation Detected";

export const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onDelete,
  onMarkAsRead,
  onClose,
  onViewPolicyViolation,
}) => {
  const { navigate } = useNotificationNavigation();

  const isPolicyViolation = notification.title === POLICY_VIOLATION_TITLE;

  const getIcon = () => {
    if (isPolicyViolation) {
      return <ShieldAlert size={16} className="text-red-500" />;
    }

    switch (notification.component) {
      case Component.USER:
        return <User size={16} className="text-blue-500" />;
      case Component.POST:
        return notification.title.includes("like") ? (
          <Heart size={16} className="text-red-500" />
        ) : (
          <MessageCircle size={16} className="text-green-500" />
        );
      case Component.HERITAGE:
        return <BookOpen size={16} className="text-purple-500" />;
      case Component.GROUP:
        return <Users size={16} className="text-indigo-500" />;
      case Component.FAMILY_TREE:
        return <TreeDeciduous size={16} className="text-green-600" />;
      case Component.FINANCE:
        return <DollarSign size={16} className="text-emerald-600" />;
      case Component.EVENT:
        return <Calendar size={16} className="text-yellow-500" />;
      case Component.VAULT:
        return <Lock size={16} className="text-gray-500" />;
      default:
        return <User size={16} className="text-gray-500" />;
    }
  };

  const formatTimeAgo = (dateString?: string) => {
    if (!dateString) return "";
    const seconds = Math.floor(
      (new Date().getTime() - new Date(dateString).getTime()) / 1000
    );

    if (seconds < 60) return "just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return new Date(dateString).toLocaleDateString();
  };

  const handleClick = () => {
    // Mark as read
    if (!notification.seen && notification.id && onMarkAsRead) {
      onMarkAsRead([notification.id]);
    }

    // Policy violation → tell parent to open the modal
    if (isPolicyViolation && notification.componentId && onViewPolicyViolation) {
      onViewPolicyViolation(notification.componentId);
      return;
    }

    if (notification.componentId) {
      navigate(notification);
    }

    if (onClose) {
      onClose();
    }
  };

  const handleToggleReadStatus = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    if (!notification.id || !onMarkAsRead) return;

    if (!notification.seen) {
      onMarkAsRead([notification.id]);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`group relative p-3 border-b border-gray-100 dark:border-gray-700 last:border-b-0
        hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-all duration-150
        ${isPolicyViolation
          ? !notification.seen
            ? "bg-red-50 dark:bg-red-900/20 border-l-4 border-l-red-500 shadow-sm"
            : "border-l-4 border-l-red-300 hover:bg-red-50/40 dark:hover:bg-red-900/10"
          : !notification.seen
            ? "bg-blue-50 dark:bg-blue-900/20 border-l-4 border-l-blue-500 shadow-sm"
            : "hover:shadow-sm"
        }`}
    >
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0 mt-1 relative">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center ${isPolicyViolation
                ? !notification.seen
                  ? "bg-red-100 dark:bg-red-800/50 ring-2 ring-red-200 dark:ring-red-700"
                  : "bg-red-50 dark:bg-red-900/30"
                : !notification.seen
                  ? "bg-blue-100 dark:bg-blue-800/50 ring-2 ring-blue-200 dark:ring-blue-700"
                  : "bg-gray-100 dark:bg-gray-700"
              }`}
          >
            {getIcon()}
          </div>
          {!notification.seen && (
            <div className="absolute -top-1 -right-1">
              <div
                className={`w-3 h-3 rounded-full border-2 border-white dark:border-gray-900 ${isPolicyViolation ? "bg-red-500" : "bg-blue-500"
                  }`}
              />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                <p
                  className={`text-sm ${!notification.seen
                      ? "font-semibold text-gray-900 dark:text-gray-100"
                      : "font-medium text-gray-700 dark:text-gray-300"
                    } ${isPolicyViolation ? "text-red-700 dark:text-red-400" : ""}`}
                >
                  {notification.title}
                </p>
                {isPolicyViolation && (
                  <span className="text-xs font-semibold text-red-600 bg-red-100 dark:bg-red-900/40 px-1.5 py-0.5 rounded-full border border-red-200 dark:border-red-700 flex items-center gap-1 whitespace-nowrap">
                    <ShieldAlert size={10} />
                    Violation
                  </span>
                )}
              </div>

              <p
                className={`text-sm leading-relaxed ${!notification.seen
                    ? "text-gray-700 dark:text-gray-300"
                    : "text-gray-600 dark:text-gray-400"
                  }`}
              >
                {notification.message}
              </p>

              <div className="flex items-center justify-between mt-2">
                {notification.createdAt && (
                  <p className="text-xs text-gray-500 dark:text-gray-500">
                    {formatTimeAgo(notification.createdAt)}
                  </p>
                )}
                <div className="flex items-center gap-1.5">
                  {!notification.seen && !isPolicyViolation && (
                    <span className="text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30 px-2 py-1 rounded-full">
                      New
                    </span>
                  )}
                  {!notification.seen && isPolicyViolation && (
                    <span className="text-xs font-medium text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30 px-2 py-1 rounded-full">
                      New
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center space-x-1 ml-2">
              {onMarkAsRead && (
                <button
                  onClick={handleToggleReadStatus}
                  className="p-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-150
                    hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-600 dark:text-blue-400
                    focus:outline-none focus:opacity-100"
                  aria-label={notification.seen ? "Mark as unread" : "Mark as read"}
                  title={notification.seen ? "Mark as unread" : "Mark as read"}
                >
                  {notification.seen ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              )}

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  onDelete(notification.id!);
                }}
                className="p-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-150
                  hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500 hover:text-red-600
                  focus:outline-none focus:opacity-100"
                aria-label="Delete notification"
                title="Delete notification"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Unread pulse indicator */}
      {!notification.seen && (
        <div className="absolute top-2 right-2">
          <div className="relative">
            <div
              className={`w-2 h-2 rounded-full animate-pulse ${isPolicyViolation ? "bg-red-500" : "bg-blue-500"
                }`}
            />
            <div
              className={`absolute inset-0 w-2 h-2 rounded-full animate-ping opacity-75 ${isPolicyViolation ? "bg-red-500" : "bg-blue-500"
                }`}
            />
          </div>
        </div>
      )}
    </div>
  );
};
