// src/types/user.ts
export interface User {
  id: string;
  name: string;
  email: string;
  status: "ACTIVE" | "SUSPENDED" | "DELETED";
  role: "SUPER_ADMIN" | "ADMIN" | "USER";
  avatar?: string;
  createdAt?: string;
  lastLoginAt?: string;
  isFollowing?: boolean;
  isFollower?: boolean;
  verified: boolean;
  newsletterSubscribed: boolean;
  isBlocked?: boolean;
  bio?: string;
  picture?: {
    id: string;
    url: string;
    type: "IMAGE";
  };
}

export interface UserProfileResponse {
  user: User;

  // Add any other profile-specific properties
}
export interface UserResponse {
  user: User;
}

export interface PaginatedResponse<T> {
  data: T[];
  next?: number;
  hasMore: boolean;
  total?: number;
  totalActive?: number;
}

export interface PasswordUpdateRequest {
  currentPassword: string;
  password: string;
  rePassword: string;
}
