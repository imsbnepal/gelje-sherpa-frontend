import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { authApi } from "@/api/auth";
import { useAuthStore } from "@/store/authStore";
import {
  LoginRequest,
  RefreshTokenRequest,
} from "@/types/auth";
import { AxiosError } from "axios"; // Import AxiosError for type checking

// Define the structure of the API error response
interface ApiErrorResponse {
  message?: string;
  statusCode?: number;
}

export const useAuth = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { setTokens, setUser, logout, setJustRegistered } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: (data: LoginRequest) => authApi.login(data),
    onSuccess: (data) => {
      setTokens(data.accessToken.token, data.refreshToken.token);
      setUser({
        id: data.id,
        name: data.name,
        email: data.email,
        phone: data.phone,
        verified: data.verified ?? null,
      });
      setJustRegistered(false);

      navigate("/home");
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      console.error("Login Error:", error);
      // Handle specific error messages from the API
      if (error.response) {
        const errorMessage =
          error.response.data?.message || "Login failed. Please try again.";
        throw new Error(errorMessage); // Propagate the error to the UI
      } else {
        throw new Error("Network error. Please check your connection.");
      }
    },
  });

 

  const refreshTokenMutation = useMutation({
    mutationFn: (data: RefreshTokenRequest) => authApi.refreshToken(data),
    onSuccess: (data) => {
      setTokens(data.accessToken.token, data.refreshToken.token);
      setUser({
        id: data.id,
        name: data.name,
        email: data.email,
        phone: data.phone,
        verified: data.verified ?? null,
      });
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      console.error("Refresh Token Error:", error);
      // Handle specific error messages from the API
      if (error.response) {
        const errorMessage =
          error.response.data?.message ||
          "Session expired. Please log in again.";
        throw new Error(errorMessage);
      } else {
        throw new Error("Network error. Please check your connection.");
      }
    },
  });

  const handleLogout = () => {
    logout();
    queryClient.clear();
    navigate("/auth/login");
  };

  return {
    login: loginMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,
    refreshToken: refreshTokenMutation.mutate,
    isRefreshing: refreshTokenMutation.isPending,
    refreshError: refreshTokenMutation.error,

    logout: handleLogout,
  };
};
