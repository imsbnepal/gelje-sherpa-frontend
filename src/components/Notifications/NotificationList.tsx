// src/components/Notifications/NotificationList.tsx
import React, { useEffect, useRef, useState } from "react";
import { RefreshCw, Inbox, AlertCircle } from "lucide-react";
import { NotificationResponse } from "@/types/notification";
import ConfirmDialog from "../ui/ConfirmDialog";
import { toast } from "sonner";
import { NotificationItem } from "./NotificationItem";

interface NotificationListProps {
  notifications?: NotificationResponse[];
  isLoading: boolean;
  hasMore: boolean;
  error?: string;
  onLoadMore: () => void;
  onDelete: (id: string) => void;
  onRefresh: () => void;
  onClearError?: () => void;
  onClose?: () => void;
  onMarkAsRead: (ids: string[]) => void;
  onViewPolicyViolation?: (postId: string) => void;
}

export const NotificationList: React.FC<NotificationListProps> = ({
  notifications = [],
  isLoading,
  hasMore,
  error,
  onLoadMore,
  onDelete,
  onRefresh,
  onClearError,
  onMarkAsRead,
  onViewPolicyViolation,
  onClose,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // --- ConfirmDialog state for delete ---
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Scroll handler for infinite scroll
  useEffect(() => {
    const handleScroll = () => {
      const element = scrollRef.current;
      if (!element || isLoading || !hasMore) return;

      const { scrollTop, scrollHeight, clientHeight } = element;
      if (scrollTop + clientHeight >= scrollHeight - 100) {
        onLoadMore();
      }
    };

    const element = scrollRef.current;
    if (element) {
      element.addEventListener("scroll", handleScroll);
      return () => element.removeEventListener("scroll", handleScroll);
    }
  }, [isLoading, hasMore, onLoadMore]);

  // --- Delete handlers ---
  const handleDelete = async (id: string) => {
    setDeleteLoading(true);
    try {
      await onDelete(id);
      toast.success("Notification deleted");
    } catch (e) {
      toast.error("Failed to delete notification");
    } finally {
      setDeleteLoading(false);
      setDeleteId(null);
    }
  };

  // --- Error state ---
  if (error && notifications.length === 0) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center max-w-xs">
            <AlertCircle
              size={40}
              className="mx-auto text-red-400 dark:text-red-500 mb-3"
            />
            <h3 className="text-base font-medium text-gray-900 dark:text-gray-100 mb-2">
              Failed to load notifications
            </h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">
              {error}
            </p>
            <div className="space-y-2">
              <button
                onClick={onRefresh}
                disabled={isLoading}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-md transition-colors disabled:opacity-50"
              >
                {isLoading ? "Retrying..." : "Try Again"}
              </button>
              {onClearError && (
                <button
                  onClick={onClearError}
                  className="w-full px-4 py-2 text-gray-600 dark:text-gray-400 text-sm hover:text-gray-800 dark:hover:text-gray-200"
                >
                  Dismiss
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Empty state
  if (notifications.length === 0 && !isLoading) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center max-w-xs">
            <Inbox
              size={32}
              className="mx-auto text-gray-400 dark:text-gray-600 mb-3"
            />
            <h3 className="text-base font-medium text-gray-900 dark:text-gray-100 mb-1">
              No notifications
            </h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              You're all caught up!
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {error && (
        <div className="px-4 py-2 bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800">
          <div className="flex items-center justify-between">
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
            {onClearError && (
              <button
                onClick={onClearError}
                className="text-red-500 hover:text-red-700 dark:hover:text-red-300"
              >
                ×
              </button>
            )}
          </div>
        </div>
      )}

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto bg-white dark:bg-gray-900"
      >
        {notifications.map((notification, index) => (
          <NotificationItem
            key={notification.id || `notification-${index}`}
            notification={notification}
            onDelete={onDelete}
            onMarkAsRead={onMarkAsRead}
            onViewPolicyViolation={onViewPolicyViolation}
            onClose={onClose}
          />
        ))}

        {isLoading && (
          <div className="p-4 text-center">
            <div className="inline-flex items-center space-x-2 text-gray-500 dark:text-gray-400">
              <RefreshCw size={16} className="animate-spin" />
              <span className="text-sm">Loading notifications...</span>
            </div>
          </div>
        )}

        {!isLoading && hasMore && notifications.length > 0 && (
          <div className="p-4 text-center">
            <button
              onClick={onLoadMore}
              className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
            >
              Load more notifications
            </button>
          </div>
        )}

        {!hasMore && notifications.length > 0 && (
          <div className="p-4 text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              You've reached the end
            </p>
          </div>
        )}
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={!!deleteId}
        onConfirm={() => handleDelete(deleteId!)}
        onCancel={() => setDeleteId(null)}
        title="Delete Notification?"
        description="Are you sure you want to delete this notification? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        loading={deleteLoading}
      />
    </div>
  );
};
