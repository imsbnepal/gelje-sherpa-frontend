import { useAuthStore } from "@/store/authStore";

export const useUserVerification = () => {
  const { user } = useAuthStore();

  // Check if the user is unverified (verified is false or null)
  const isUnverified =
    user && (user.verified === false || user.verified === null);

  // Utility function to determine if API calls should be blocked
  const shouldBlockApiCall = () => isUnverified;

  return {
    user,
    isUnverified,
    shouldBlockApiCall,
  };
};
