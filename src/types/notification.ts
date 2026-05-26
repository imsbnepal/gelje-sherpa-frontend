// src/types/notification.ts
export interface NotificationResponse {
  id?: string;
  title: string;
  message: string;
  component: Component;
  componentId?: string;
  seen: boolean;
  createdAt?: string;
}

export interface NotificationCountResponse {
  count: number;
}

export interface PageResponse<T> {
  content: T[];
  nextPage?: string;
  hasNext: boolean;
  totalElements?: number;
}

export interface UserDeviceRequest {
  deviceToken: string;
  userAgent?: string;
}

export enum Component {
  NONE = "NONE",
  POST = "POST",
  USER = "USER",
  COMMENT = "COMMENT",
  GROUP = "GROUP",
  FINANCE = "FINANCE",
  EVENT = "EVENT",
  VAULT = "VAULT",
  FAMILY_TREE = "FAMILY_TREE",
  HERITAGE = "HERITAGE",
  ORGANIZATION_TREE = "ORGANIZATION_TREE",
  OWNER_TRANSFER = "OWNER_TRANSFER",
  CONTACT_US = "CONTACT_US",
}
