// api/auth.ts
import api, { tokenRefreshInstance } from "./axiosConfig";
import { LoginRequest, AuthResponse, RefreshTokenRequest } from "@/types/auth";
import { useAuthStore } from "@/store/authStore";
import { toast } from "sonner";

export const authApi = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/v1/auth/login", data);
    if (
      response.data.userType !== "ADMIN" &&
      response.data.userType !== "SUPER_ADMIN"
    ) {
      toast.error("You are not authorized to access this resource");
      useAuthStore.getState().logout();
      throw new Error("you are not authorized to access this resource");
    }
    useAuthStore.getState().setUser({
      id: response.data.id,
      name: response.data.name,
      email: response.data.email,
      phone: response.data.phone,
      verified: response.data.verified, // Set verified
    });
    useAuthStore.getState().setUserType(response.data.userType);
    useAuthStore
      .getState()
      .setTokens(
        response.data.accessToken.token,
        response.data.refreshToken.token
      );
    useAuthStore.getState().setJustRegistered(false);
    return response.data;
  },

  refreshToken: async (data: RefreshTokenRequest): Promise<AuthResponse> => {
    try {
      // Use tokenRefreshInstance instead of api to avoid the interceptor loop
      const response = await tokenRefreshInstance.post<AuthResponse>(
        "/v1/auth/token/refresh",
        data
      );

      if (
        response.data.userType !== "ADMIN" &&
        response.data.userType !== "SUPER_ADMIN"
      ) {
        throw new Error("you are not authorized to access this resource");
      }
      // Update auth store with new tokens and user data
      useAuthStore
        .getState()
        .setTokens(
          response.data.accessToken.token,
          response.data.refreshToken.token
        );
      useAuthStore.getState().setUser({
        id: response.data.id,
        name: response.data.name,
        email: response.data.email,
        phone: response.data.phone,
        verified: response.data.verified, // Set verified
      });
      useAuthStore.getState().setUserType(response.data.userType);
      return response.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
          "Failed to refresh token. Please log in again."
      );
    }
  },

  resendVerification: async (email: string): Promise<void> => {
    await api.post("/v1/user/resend-verification", { email });
  },
};
