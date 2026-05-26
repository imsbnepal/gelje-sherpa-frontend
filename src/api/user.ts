// src/api/user.ts
import { AuthResponse, ForgotPasswordRequest } from "@/types/auth";
import api from "./axiosConfig";
import {
  User,
  UserResponse,
  UserProfileResponse,
  PasswordUpdateRequest,
  PaginatedResponse,
} from "@/types/user";

type UsersApiResponse = PaginatedResponse<User>;

export const getAllUsers = async (): Promise<User[]> => {
  const response = await api.get<UsersApiResponse>("/v1/user/all");
  return response.data.data;
};

export const searchUsers = async (
  query: string,
  next?: number | null,
  page?: number,
): Promise<{
  users: User[];
  next: number | null;
  hasNext: boolean;
  totalPage?: number;
}> => {
  const params: any = {};

  // Convert frontend page (1-based) to backend next (0-based)
  if (page !== undefined && page > 1) {
    params.next = page - 1;
  } else if (next !== null && next !== undefined) {
    params.next = next;
  }

  // Only add name filter if query is provided
  if (query && query.trim()) {
    params.name = query.trim();
  }

  const response = await api.get("/v1/admin/user/all", { params });

  return {
    users: response.data.data || [],
    next: response.data.next ? parseInt(response.data.next) : null,
    hasNext: response.data.hasNext || false,
    totalPage: response.data.totalPage || 1,
  };
};

export const getUserProfile = async (
  userId: string,
): Promise<UserProfileResponse> => {
  const response = await api.get("/v1/user/profile", {
    params: { userId },
  });
  return response.data;
};

export const passwordChange = async (
  data: PasswordUpdateRequest,
): Promise<void> => {
  await api.put("/v1/user/password-change", data);
};

export const OtpEmailVerify = async (email?: string): Promise<void> => {
  const emailUrl = "/v1/user/forgot-password/send-otp";
  if (email) {
    const response = await api.post(emailUrl, { email });
    return response.data;
  }
};

export const OtpVerify = async (
  email: string,
  otp: string,
): Promise<AuthResponse> => {
  const otpVerifyUrl = "/v1/user/forgot-password/verify-otp";
  if (otp && email) {
    const response = await api.post(otpVerifyUrl, { email, otp });
    return response.data;
  }
  throw new Error("OTP and email are required for OTP verification");
};

export const PasswordReset = async (
  accessToken: string,
  email: string,
  passwordBaseRequest: ForgotPasswordRequest,
): Promise<void> => {
  const response = await api.post(
    "/v1/user/forgot-password/reset-password",
    {
      email,
      passwordBaseRequest,
    },
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );
  return response.data;
};

export const updateEmail = async (
  accessToken: string,
  email: string,
): Promise<void> => {
  const response = await api.put(
    "/v1/user/email-update",
    { email },
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );
  return response.data;
};

export const filterUsersByName = async (
  name: string,
  next?: number | null,
): Promise<{
  users: User[];
  next: number | null;
  hasNext: boolean;
  totalPage?: number;
}> => {
  const params: any = { name: name.trim() };

  if (next !== null && next !== undefined) {
    params.next = next;
  }

  const response = await api.get("/v1/user/filter", { params });

  return {
    users: response.data.data || [],
    next: response.data.next ? parseInt(response.data.next) : null,
    hasNext: response.data.hasNext || false,
    totalPage: response.data.totalPage || 1,
  };
};

export const suspendContent = async (
  contentType: "USER",
  contentId: string,
): Promise<void> => {
  await api.post("/v1/admin/suspend-content", {
    contentType,
    contentId,
  });
};

export const getSuspendedUsersByStatus = async (
  verified: boolean,
  next?: number | null,
): Promise<{
  users: User[];
  next: number | null;
  hasNext: boolean;
}> => {
  const params: any = {
    status: "SUSPENDED",
    verified: verified,
  };

  if (next !== null && next !== undefined) {
    params.next = next;
  }

  const response = await api.get("/v1/admin/user", { params });

  return {
    users: response.data.data || [],
    next: response.data.next ? parseInt(response.data.next) : null,
    hasNext: response.data.hasNext || false,
  };
};

export const changeUserRole = async (
  userId: string,
  userType: "ADMIN" | "USER",
): Promise<void> => {
  await api.put("/v1/admin/user/change-role", {
    userId,
    userType,
  });
};

export const getTotalUsers = async (): Promise<number> => {
  const response = await api.get("/v1/admin/user/total");
  console.log("Total users API response:", response.data);

  return (
    response.data.total ||
    response.data.data?.total ||
    response.data.count ||
    response.data.data ||
    response.data ||
    0
  );
};

export const getUsersByDays = async (
  days: number,
): Promise<{
  users: User[];
  total: number;
}> => {
  const response = await api.get(`/v1/admin/user/total/after-days`, {
    params: { days },
  });
  const users = Array.isArray(response.data) ? response.data : [];
  return {
    users: users,
    total: users.length,
  };
};

export const getUsersByDate = async (date: string): Promise<User[]> => {
  const response = await api.get("/v1/admin/user/create-at", {
    params: { date },
  });
  return response.data;
};

export const getUsersByDateRange = async (
  startDate: string,
  endDate: string,
  dateType: "createdAt" | "lastLogin" | "lastActive" = "createdAt",
  next?: number | null,
): Promise<{
  users: User[];
  next: number | null;
  hasNext: boolean;
  totalPage?: number;
}> => {
  const params: any = {};

  if (startDate) {
    params.sDate = startDate;
  }

  if (endDate) {
    params.eDate = endDate;
  }

  if (dateType === "lastLogin") {
    params.loginBy = true;
  } else if (dateType === "lastActive") {
    params.activeBy = true;
  }

  if (next !== null && next !== undefined) {
    params.next = next;
  }

  const response = await api.get("/v1/admin/user/date-range", { params });

  return {
    users: response.data.data || [],
    next: response.data.next ? parseInt(response.data.next) : null,
    hasNext: response.data.hasNext || false,
    totalPage: response.data.totalPage || 1,
  };
};

export const getUserActivityStats = async (
  userId: string,
): Promise<{
  familyTree: number;
  orgTree: number;
  group: number;
  finance: number;
  event: number;
  heritage: number;
}> => {
  const response = await api.get(`/v1/admin/user/userdata/${userId}`);
  return response.data;
};
