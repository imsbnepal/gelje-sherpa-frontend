// src/store/notificationStore.ts
import { create } from "zustand";

interface NotificationStore {
  isOpen: boolean;
  hasMore: boolean;
  setOpen: (isOpen: boolean) => void;
  setHasMore: (hasMore: boolean) => void;
  reset: () => void;
}

export const useNotificationStore = create<NotificationStore>((set) => ({
  isOpen: false,
  hasMore: true,
  setOpen: (isOpen) => set({ isOpen }),
  setHasMore: (hasMore) => set({ hasMore }),
  reset: () => set({ isOpen: false, hasMore: true }),
}));
