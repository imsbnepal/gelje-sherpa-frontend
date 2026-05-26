import React, { useEffect, useRef, useCallback, useState } from "react";
import { NotificationBadge } from "./NotificationBadge";
import { NotificationList } from "./NotificationList";
import { useNotifications } from "@/hooks/useNotification";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notificationApi } from "@/api/notification";

interface NotificationDropdownProps {
  className?: string;
  externalCount?: number;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  className = "",
  externalCount = 0,
}) => {
  const queryClient = useQueryClient();
  const {
    notifications = [],
    isLoading,
    isOpen,
    hasMore,
    error,
    setOpen,
    deleteNotification,
    loadMore,
    // refresh,
    clearError,
    markAsRead,
  } = useNotifications();

  const displayCount = externalCount;
  const dropdownRef = useRef<HTMLDivElement>(null);

  // ── Policy Violation Modal state (lifted here so it survives dropdown close) ──
  const [policyViolationPostId, setPolicyViolationPostId] = useState<string | null>(null);
  const isPolicyModalOpen = !!policyViolationPostId;

  const handleViewPolicyViolation = useCallback((postId: string) => {
    setPolicyViolationPostId(postId);
    // Close the dropdown so it doesn't interfere
    setOpen(false);
  }, [setOpen]);

  const handleClosePolicyModal = useCallback(() => {
    setPolicyViolationPostId(null);
  }, []);

  // FIXED: Working Mark All Read Mutation
  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      const unreadIds = notifications
        .filter((n) => !n.seen && n.id)
        .map((n) => n.id!);

      if (unreadIds.length === 0) return [];

      // Call your mark as read API for each notification
      await Promise.all(unreadIds.map((id) => notificationApi.markAsRead(id)));
      return unreadIds;
    },
    onSuccess: (markedIds) => {
      // console.log("Successfully marked as read:", markedIds);

      // Update the count to 0 since all are marked as read
      queryClient.setQueryData(["notification-count"], (old: any) => {
        return { ...old, count: 0 };
      });

      // Update notifications cache to mark them as read
      queryClient.setQueryData(["notifications"], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          pages:
            old.pages?.map((page: any) => ({
              ...page,
              data:
                page.data?.map((notification: any) =>
                  markedIds.includes(notification.id)
                    ? { ...notification, seen: true }
                    : notification
                ) || [],
            })) || [],
        };
      });

      // Refresh to ensure consistency
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ["notification-count"] });
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
      }, 100);
    },
    onError: () => {
      // console.error("Failed to mark all as read:", error);
    },
  });

  // FIXED: Working Refresh Mutation
  const refreshMutation = useMutation({
    mutationFn: async () => {
      // Force refresh both queries
      await queryClient.invalidateQueries({ queryKey: ["notifications"] });
      await queryClient.invalidateQueries({ queryKey: ["notification-count"] });

      // Wait a bit for the queries to refetch
      await new Promise((resolve) => setTimeout(resolve, 500));
      return true;
    },
  });

  // FIXED: Mark All Read Handler
  const handleMarkAllAsRead = useCallback(() => {
    const unreadCount = notifications.filter((n) => !n.seen && n.id).length;

    // console.log("Mark all as read - unread count:", unreadCount);

    if (unreadCount > 0) {
      markAllAsReadMutation.mutate();
    }
  }, [notifications, markAllAsReadMutation]);

  // FIXED: Refresh Handler
  const handleRefresh = useCallback(() => {
    refreshMutation.mutate();
  }, [refreshMutation]);

  // Auto-mark notifications as read when dropdown is opened (keep existing logic)
  useEffect(() => {
    if (isOpen && notifications.length > 0) {
      const unreadNotifications = notifications.filter((n) => !n.seen && n.id);

      if (unreadNotifications.length > 0) {
        const timer = setTimeout(() => {
          const unreadIds = unreadNotifications.map((n) => n.id!);

          // Use the mark all read mutation for auto-marking too
          Promise.all(unreadIds.map((id) => notificationApi.markAsRead(id)))
            .then(() => {
              queryClient.setQueryData(["notification-count"], (old: any) => {
                if (!old) return old;
                const newCount = Math.max(
                  0,
                  (old.count || 0) - unreadIds.length
                );
                return { ...old, count: newCount };
              });

              queryClient.invalidateQueries({
                queryKey: ["notification-count"],
              });
              queryClient.invalidateQueries({ queryKey: ["notifications"] });
            })
            .catch(console.error);
        }, 2000);

        return () => clearTimeout(timer);
      }
    }
  }, [isOpen, notifications, queryClient]);

  // Get current unread count from notifications
  const currentUnreadCount = notifications.filter((n) => !n.seen).length;

  // Click outside handler — skip when policy modal is open
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      // Don't close dropdown if policy violation modal is showing
      if (isPolicyModalOpen) return;

      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    if (isOpen) {
      // Add both mouse and touch events for better mobile support
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);

      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        document.removeEventListener("touchstart", handleClickOutside);
      };
    }
  }, [isOpen, setOpen, isPolicyModalOpen]);

  // FIXED: Enable escape key handler (uncommented)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        setOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen, setOpen]);

  const handleToggleOpen = useCallback(() => {
    const newOpenState = !isOpen;
    setOpen(newOpenState);

    if (newOpenState) {
      handleRefresh();
    }
  }, [isOpen, setOpen, handleRefresh]);

  // FIXED: Handle overlay click for mobile
  const handleOverlayClick = useCallback(() => {
    setOpen(false);
  }, [setOpen]);

  return (
    <>
      <div className={`relative ${className}`} ref={dropdownRef}>
        <NotificationBadge
          count={displayCount}
          onClick={handleToggleOpen}
          isOpen={isOpen}
        />

        {isOpen && (
          <>
            {/* FIXED: Mobile overlay with click handler */}
            <div
              className="fixed inset-0 z-40 bg-opacity-25 md:hidden"
              onClick={handleOverlayClick}
              onTouchStart={handleOverlayClick}
            />

            <div className="absolute right-0 top-full mt-2 z-50 w-80 sm:w-96 h-96 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl transform transition-all duration-200 ease-out origin-top-right scale-100 opacity-100">
              <div className="absolute -top-1 right-4 w-2 h-2 bg-white dark:bg-gray-900 border-l border-t border-gray-200 dark:border-gray-700 transform rotate-45"></div>

              <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Notifications
                  {currentUnreadCount > 0 && (
                    <span className="ml-2 text-sm text-blue-600 dark:text-blue-400">
                      ({currentUnreadCount} unread)
                    </span>
                  )}
                </h2>
                <div className="flex items-center space-x-2">
                  {/* FIXED: Mark All Read Button */}
                  <button
                    onClick={handleMarkAllAsRead}
                    disabled={
                      markAllAsReadMutation.isPending || currentUnreadCount === 0
                    }
                    className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 px-2 py-1 rounded border border-blue-200 dark:border-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {markAllAsReadMutation.isPending
                      ? "Marking..."
                      : `Mark all read (${currentUnreadCount})`}
                  </button>

                  {/* FIXED: Refresh Button */}
                  <button
                    onClick={handleRefresh}
                    disabled={refreshMutation.isPending || isLoading}
                    className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label="Refresh notifications"
                  >
                    <svg
                      className={`w-4 h-4 text-gray-600 dark:text-gray-400 ${
                        refreshMutation.isPending || isLoading
                          ? "animate-spin"
                          : ""
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="h-80 overflow-hidden">
                <NotificationList
                  notifications={notifications}
                  isLoading={isLoading}
                  hasMore={hasMore}
                  error={error}
                  onLoadMore={loadMore}
                  onDelete={deleteNotification}
                  onRefresh={handleRefresh}
                  onClearError={clearError}
                  onMarkAsRead={markAsRead}
                  onViewPolicyViolation={handleViewPolicyViolation}
                  onClose={() => setOpen(false)}
                />
              </div>
            </div>
          </>
        )}
      </div>

    </>
  );
};
