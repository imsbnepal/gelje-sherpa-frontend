import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";

export const useNotificationPolling = (intervalMs: number = 30000) => {
  const queryClient = useQueryClient();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const poll = async () => {
      try {
        await queryClient.invalidateQueries({
          queryKey: ["notification-count"],
          refetchType: "active",
        });
      } catch (error) {
        console.error("Error polling notifications:", error);
      }
    };

    // Start polling
    intervalRef.current = setInterval(poll, intervalMs);

    // Initial poll
    poll();

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [intervalMs, queryClient]);

  return {
    pollNow: () => {
      queryClient.invalidateQueries({
        queryKey: ["notification-count"],
        refetchType: "active",
      });
    },
  };
};
