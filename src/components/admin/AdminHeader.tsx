import { Bell, Search, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocation, useNavigate } from "react-router-dom";
import { NotificationDropdown } from "@/components/Notifications/NotificationDropdown";
import { useQuery } from "@tanstack/react-query";
import { notificationApi } from "@/api/notification";
import { useNotificationPolling } from "@/hooks/useNotificationPolling";

export function AdminHeader() {
  const navigate = useNavigate();
  const location = useLocation();

  const getPageTitle = (pathname: string) => {
    if (pathname.startsWith('/home/users')) return 'Users';
    if (pathname.startsWith('/home/filters')) return 'Filter Words';
    if (pathname.startsWith('/home/reports')) return 'Reports';
    if (pathname.startsWith('/home/posts')) return 'Posts';
    if (pathname.startsWith('/home/heritage')) return 'Heritage';
    if (pathname.startsWith('/home/comments')) return 'Comments';
    if (pathname.startsWith('/home/activity')) return 'Activity';
    if (pathname.startsWith('/home/analytics')) return 'Analytics';
    if (pathname.startsWith('/home/contact-feedback')) return 'Contact/Feedback';
    if (pathname.startsWith('/home/settings')) return 'Settings';
    if (pathname.startsWith('/home/newsletter')) return 'Newsletter';
    if (pathname.startsWith('/home/event')) return 'Event';
    return 'Dashboard';
  };

  const title = getPageTitle(location.pathname);

  // Fetch notification count
  const { data: countData } = useQuery({
    queryKey: ["notification-count"],
    queryFn: notificationApi.getNotificationCount,
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
    retry: 3,
  });

  // Enable polling for real-time updates
  useNotificationPolling(30000); // Poll every 30 seconds

  const notificationCount = countData?.count || 0;

  return (
    <header className="bg-admin-card border-b px-6 py-4 flex items-center justify-between shadow-card">
      <div className="flex items-center space-x-4">
        <h1 className="text-2xl font-bold text-foreground">{title}</h1>
      </div>

      <div className="flex items-center space-x-4">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search users, activities..."
            className="pl-10 w-80"
          />
        </div>

        {/* Notifications - Now Functional */}
        <NotificationDropdown
          externalCount={notificationCount}
          className="relative"
        />

        {/* Settings */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/home/settings")}
        >
          <Settings className="w-5 h-5" />
        </Button>
      </div>
    </header>
  );
}
