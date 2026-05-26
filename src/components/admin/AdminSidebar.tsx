import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Activity,
  Settings,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Bell,
  Search,
  User,
  LogOut,
  Lock,
  LockOpen as LockOpenIcon,
  Trash2 as Trash2Icon,
  ChevronDown,
  FileText,
  Crown,
  MessageSquare,
  Newspaper,
  Filter,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useAuthStore } from "@/store/authStore";
import type { UserDetail } from "@/types/profile";
import { useQueryClient } from "@tanstack/react-query";
import { useUserSearch } from "@/hooks/useUserSearch";
import { Link, useNavigate } from "react-router-dom";

const navigationItems = [
  { title: "Dashboard", url: "/home", icon: LayoutDashboard },
  { title: "Users", url: "users", icon: Users },

  { title: "Contact/Feedback", url: "contact-feedback", icon: MessageSquare },
  { title: "Settings", url: "settings", icon: Settings },
  {title: "FAQ", url: "faq", icon: FileText },
];

interface AdminSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function AdminSidebar({
  collapsed,
  onToggleCollapse,
}: AdminSidebarProps) {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;
  const [userDetail, setUserDetail] = useState<UserDetail | null>(null);
  const queryClient = useQueryClient();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen((prev) => !prev);
  };
  const { getInitials } = useUserSearch();
  const isActive = (path: string) => {
    // Exact match for dashboard, otherwise startsWith for subpaths
    if (path === "/admin") {
      return currentPath === "/admin";
    }

    if (path === "/home") {
      return currentPath === "/home";
    }
    return currentPath.startsWith(`/home/${path}`);

    // return currentPath.startsWith(path);
  };

  const handleLogout = () => {
    queryClient.clear(); // Clear all queries
    queryClient.removeQueries({ queryKey: ["familyTrees"] }); // Remove specific query
    logout();
    navigate("/login");
  };
  return (
    <div
      className={cn(
        "flex flex-col bg-admin-sidebar border-r transition-all duration-300 ease-smooth",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-admin-sidebar-muted/20">
        {!collapsed && (
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
              <LayoutDashboard className="w-4 h-4 text-white" />
            </div>
            <span className="text-admin-sidebar-foreground font-semibold">
              Admin Panel
            </span>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleCollapse}
          className="text-admin-sidebar-muted hover:text-admin-sidebar-foreground hover:bg-admin-sidebar-muted/10"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navigationItems.map((item) => {
          const active = isActive(item.url);
          return (
            <NavLink
              key={item.title}
              to={item.url}
              className={({ isActive }) =>
                cn(
                  "flex items-center space-x-3 px-3 py-2 rounded-lg transition-all duration-200",
                  isActive
                    ? "bg-admin-sidebar-accent text-white shadow-glow font-semibold"
                    : "text-admin-sidebar-muted hover:text-admin-sidebar-foreground"
                )
              }
              end // Optional: makes sure it matches exactly for root routes like `/home`
            >
              <item.icon className={cn("w-5 h-5 flex-shrink-0")} />
              {!collapsed && <span>{item.title}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-admin-sidebar-muted/20">
        {isAuthenticated && user && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="w-full mt-4 flex items-center justify-between p-2 bg-admin-sidebar-muted/5 hover:bg-admin-sidebar-muted/10 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage
                      className="object-contain"
                      src={userDetail?.profileImage?.url}
                      alt={user.name}
                      onError={(e) => {
                        e.currentTarget.src = "/placeholder.svg";
                      }}
                    />
                    <AvatarFallback className="text-xs">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  {!collapsed && (
                    <div className="flex flex-col flex-1">
                      <span className="text-sm font-semibold text-admin-sidebar-foreground">
                        {user.name}
                      </span>
                      <span className="text-xs text-admin-sidebar-muted">
                        {user.email}
                      </span>
                    </div>
                  )}
                </div>
                {!collapsed && (
                  <ChevronDown size={16} className="text-muted-foreground" />
                )}
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56 mt-2">
              <DropdownMenuItem asChild>
                <Link to="/home/profile" className="flex items-center">
                  <User size={16} className="mr-2" />
                  <span>Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleLogout}
                className="text-red-500 cursor-pointer"
              >
                <LogOut size={16} className="mr-2" />
                <span>Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  );
}
