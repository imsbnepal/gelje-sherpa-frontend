// src/api/notification.ts
import api from "./axiosConfig";
import {
  NotificationResponse,
  NotificationCountResponse,
  PageResponse,
  UserDeviceRequest,
} from "../types/notification";

const NOTIFICATION_BASE_URL = "/v1/notification";

export const notificationApi = {
  getNotifications: async (
    next?: string
  ): Promise<PageResponse<NotificationResponse>> => {
    try {
      const params = next ? { next } : {};
      const response = await api.get(NOTIFICATION_BASE_URL, { params });

      return {
        content: (response.data.data || []).map((n: any) => ({
          ...n,
          createdAt: n.timestamp
            ? new Date(n.timestamp).toISOString()
            : undefined,
        })),
        nextPage: response.data.next,
        hasNext: response.data.hasNext || false,
        totalElements: response.data.data?.length || 0,
      };
    } catch (error) {
      console.error("Error fetching notifications:", error);
      throw error;
    }
  },
  getNotificationCount: async (): Promise<NotificationCountResponse> => {
    try {
      const response = await api.get(`${NOTIFICATION_BASE_URL}/new/count`);
      return response.data;
    } catch (error) {
      console.error("Error fetching notification count:", error);
      throw error;
    }
  },

  deleteNotification: async (notificationId: string): Promise<void> => {
    try {
      await api.delete(`${NOTIFICATION_BASE_URL}/${notificationId}`);
    } catch (error) {
      console.error("Error deleting notification:", error);
      throw error;
    }
  },

  markAsRead: async (notificationId: string): Promise<void> => {
    try {
      await api.patch(`${NOTIFICATION_BASE_URL}/${notificationId}/read`);
    } catch (error) {
      console.error("Error marking notification as read:", error);
      throw error;
    }
  },

  attachDevice: async (deviceRequest: UserDeviceRequest): Promise<void> => {
    try {
      await api.post(`${NOTIFICATION_BASE_URL}/device`, deviceRequest);
    } catch (error) {
      console.error("Error attaching device:", error);
      throw error;
    }
  },

  detachDevice: async (deviceRequest: UserDeviceRequest): Promise<void> => {
    try {
      await api.delete(`${NOTIFICATION_BASE_URL}/device`, {
        data: deviceRequest,
      });
    } catch (error) {
      console.error("Error detaching device:", error);
      throw error;
    }
  },
};
