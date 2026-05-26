import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { notificationApi } from "../api/notification";
import { NotificationResponse, Component } from "../types/notification";
import { useNotificationStore } from "../store/notificationStore";

// Query keys for caching
const QUERY_KEYS = {
  notifications: ["notifications"] as const,
  notificationCount: ["notification-count"] as const,
} as const;

// --- Main Notification Hook with TanStack Query ---
export const useNotifications = (options?: { disableCountQuery?: boolean }) => {
  const queryClient = useQueryClient();
  const store = useNotificationStore();
  const initializedRef = useRef(false);

  // Query for notification count with stale time
  const {
    // data: countData,
    // error: countError,
    // isLoading: isCountLoading,
    refetch: refetchCount,
  } = useQuery({
    queryKey: ["notification-count"],
    queryFn: notificationApi.getNotificationCount,
    staleTime: 2 * 60 * 1000, // 2 minutes - data considered fresh
    gcTime: 5 * 60 * 1000, // 5 minutes - garbage collection time
    refetchInterval: store.isOpen ? false : 5 * 60 * 1000, // Only poll when closed, every 5 mins
    refetchIntervalInBackground: false,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    enabled: !options?.disableCountQuery,
  });

  // Query for notifications list with pagination
  const {
    data: notificationsData,
    error: notificationsError,
    isLoading: isNotificationsLoading,
    refetch: refetchNotifications,
  } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => notificationApi.getNotifications(),
    staleTime: 30 * 1000, // 1 minute for notification list
    gcTime: 1 * 60 * 1000,
    enabled: false, // Only fetch when explicitly called
    retry: 2,
  });

  // Mutation for marking notifications as read
  const markAsReadMutation = useMutation({
    mutationFn: async (notificationIds: string[]) => {
      // Mark multiple notifications as read
      await Promise.all(
        notificationIds.map((id) => notificationApi.markAsRead(id))
      );
      return notificationIds;
    },
    onMutate: async (notificationIds) => {
      // Optimistic update for count
      await queryClient.cancelQueries({
        queryKey: QUERY_KEYS.notificationCount,
      });

      const previousCount = queryClient.getQueryData(
        QUERY_KEYS.notificationCount
      );

      // Optimistically update the count
      queryClient.setQueryData(QUERY_KEYS.notificationCount, (old: any) => {
        if (!old) return old;
        const newCount = Math.max(0, (old.count || 0) - notificationIds.length);
        return { ...old, count: newCount };
      });

      // Also update notifications list if available
      queryClient.setQueryData(QUERY_KEYS.notifications, (old: any) => {
        if (!old?.content) return old;
        return {
          ...old,
          content: old.content.map((notification: NotificationResponse) =>
            notificationIds.includes(notification.id!)
              ? { ...notification, seen: true }
              : notification
          ),
        };
      });

      return { previousCount };
    },
    onError: (_err, _notificationIds, context) => {
      // Rollback on error
      if (context?.previousCount) {
        queryClient.setQueryData(
          QUERY_KEYS.notificationCount,
          context.previousCount
        );
      }
    },
    onSuccess: () => {
      // Refetch to ensure consistency after a delay
      setTimeout(() => {
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.notificationCount,
        });
      }, 1000);
    },
  });

  // Mutation for deleting notification
  const deleteNotificationMutation = useMutation({
    mutationFn: notificationApi.deleteNotification,
    onMutate: async (notificationId) => {
      await queryClient.cancelQueries({
        queryKey: QUERY_KEYS.notificationCount,
      });

      const previousCount = queryClient.getQueryData(
        QUERY_KEYS.notificationCount
      );
      const previousNotifications = queryClient.getQueryData(
        QUERY_KEYS.notifications
      );

      // Find if the notification being deleted was unread
      const notifications = (previousNotifications as any)?.content || [];
      const deletedNotification = notifications.find(
        (n: NotificationResponse) => n.id === notificationId
      );
      const wasUnread = deletedNotification && !deletedNotification.seen;

      // Optimistically update count if notification was unread
      if (wasUnread) {
        queryClient.setQueryData(QUERY_KEYS.notificationCount, (old: any) => {
          if (!old) return old;
          return { ...old, count: Math.max(0, (old.count || 0) - 1) };
        });
      }

      // Remove from notifications list
      queryClient.setQueryData(QUERY_KEYS.notifications, (old: any) => {
        if (!old?.content) return old;
        return {
          ...old,
          content: old.content.filter(
            (n: NotificationResponse) => n.id !== notificationId
          ),
        };
      });

      return { previousCount, previousNotifications, wasUnread };
    },
    onError: (_err, _notificationId, context) => {
      // Rollback on error
      if (context?.previousCount) {
        queryClient.setQueryData(
          QUERY_KEYS.notificationCount,
          context.previousCount
        );
      }
      if (context?.previousNotifications) {
        queryClient.setQueryData(
          QUERY_KEYS.notifications,
          context.previousNotifications
        );
      }
    },
  });

  // Initialize and fetch data when dropdown opens
  const handleSetOpen = useCallback(
    (isOpen: boolean) => {
      store.setOpen(isOpen);

      if (isOpen && !initializedRef.current) {
        refetchNotifications().then((result) => {
          if (result.data) {
            store.setHasMore(result.data.hasNext);
          }
        });
        initializedRef.current = true;
      }
    },
    [refetchNotifications, store]
  );

  // Manual refresh function
  const refresh = useCallback(async () => {
    await refetchNotifications();

    queryClient.invalidateQueries({ queryKey: ["notification-count"] });
  }, [refetchCount, refetchNotifications]);

  // Mark as read function
  const markAsRead = useCallback(
    (ids: string[]) => {
      if (ids.length > 0) {
        markAsReadMutation.mutate(ids);
      }
    },
    [markAsReadMutation]
  );

  // Delete notification function
  const deleteNotification = useCallback(
    (id: string) => {
      deleteNotificationMutation.mutate(id);
    },
    [deleteNotificationMutation]
  );

  // Load more function (for pagination)
  const loadMore = useCallback(async () => {
    // if (!store.hasMore || isNotificationsLoading) return;

    const currentData = queryClient.getQueryData(
      QUERY_KEYS.notifications
    ) as any;

    if (!currentData?.hasNext || isNotificationsLoading) return;

    if (currentData?.nextPage) {
      try {
        const newData = await notificationApi.getNotifications(
          currentData.nextPage
        );
        queryClient.setQueryData(QUERY_KEYS.notifications, (old: any) => {
          if (!old) return newData;
          const existingIds = new Set(
            (old.content || []).map((n: any) => n.id)
          );
          const uniqueNewContent = (newData.content || []).filter(
            (n: any) => !existingIds.has(n.id)
          );
          return {
            ...newData,
            content: [...(old.content || []), ...uniqueNewContent],
          };
        });
        // store.setHasMore(newData.hasNext);
      } catch (error) {
        console.error("Failed to load more notifications:", error);
      }
    }
  }, [isNotificationsLoading, queryClient]);

  // Auto-mark as read when dropdown opens (optional)
  useEffect(() => {
    if (store.isOpen && notificationsData?.content) {
      const unreadNotifications = notificationsData.content.filter(
        (n: NotificationResponse) => !n.seen && n.id
      );

      if (unreadNotifications.length > 0) {
        // Auto-mark as read after 2 seconds of viewing
        const timer = setTimeout(() => {
          const unreadIds = unreadNotifications.map(
            (n: NotificationResponse) => n.id!
          );
          markAsRead(unreadIds);
        }, 2000);

        return () => clearTimeout(timer);
      }
    }
  }, [store.isOpen, notificationsData?.content, markAsRead]);

  return {
    // Data
    notifications: notificationsData?.content || [],

    // Loading states
    isLoading: isNotificationsLoading,
    // isCountLoading,

    // State
    isOpen: store.isOpen,
    hasMore: notificationsData?.hasNext ?? false,

    // Errors
    error: notificationsError?.message,

    // Actions
    setOpen: handleSetOpen,
    deleteNotification,

    loadMore,
    refresh,
    markAsRead: () => {},
    clearError: () => {
      queryClient.removeQueries({ queryKey: ["notifications"] });
    },

    reset: () => {
      queryClient.clear();
      store.reset();
      initializedRef.current = false;
    },
  };
};

// --- Navigation Hook (unchanged) ---
export const useNotificationNavigation = () => {
  const navigate = useNavigate();

  const goTo = useCallback(
    (notification: NotificationResponse) => {
      if (!notification) return;

      switch (notification.component) {
        case Component.USER:
          if (notification.componentId) navigate(`/home/users`);
          break;
        // case Component.POST:
        //   if (notification.componentId)
        //     navigate(`/home/post/${notification.componentId}`);
        //   break;
        // case Component.HERITAGE:
        //   if (notification.componentId)
        //     navigate(`/home/heritage/details/${notification.componentId}`);
        //   break;
        // case Component.COMMENT:
        //   if (notification.componentId) {
        //     if (notification.message?.includes("heritage")) {
        //       navigate(`/home/heritage/details/${notification.componentId}`);
        //     } else if (notification.message?.includes("post")) {
        //       navigate(`/home/post/${notification.componentId}`);
        //     } else {
        //       navigate(`/home/heritage/details/${notification.componentId}`);
        //     }
        //   }
        //   break;
        // case Component.GROUP:
        //   if (notification.componentId)
        //     navigate(`/home/group/${notification.componentId}`);
        //   break;
        // case Component.FAMILY_TREE:
        //   // Add this case
        //   if (notification.componentId) {
        //     // Check if it's a join request notification
        //     if (notification.message?.includes("requested to join")) {
        //       openFamilyTreeJoinRequests(notification.componentId);
        //     } else {
        //       // For other family tree notifications, navigate to the tree
        //       navigate(`/home/family-tree/${notification.componentId}`);
        //     }
        //   }
        //   break;
        // case Component.FINANCE:
        //   if (notification.componentId)
        //     navigate(`/home/finance/${notification.componentId}`);
        //   break;
        // case Component.EVENT:
        //   if (notification.componentId)
        //     navigate(`/home/events/${notification.componentId}`);
        //   break;
        // case Component.ORGANIZATION_TREE:
        //   if (notification.componentId)
        //     navigate(`/home/organization/tree/${notification.componentId}`);
        //   break;
        // case Component.OWNER_TRANSFER:
        //   //   openTransferRequests();
        //   break;

        case Component.CONTACT_US:
          navigate(`/home/contact-feedback`);
        default:
          break;
      }
    },
    [navigate] // Add to dependencies
  );

  return { navigate: goTo };
};
