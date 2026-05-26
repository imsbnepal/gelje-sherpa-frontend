import { useState } from "react";
import { Outlet } from "react-router-dom";
import { AdminSidebar } from "./AdminSidebar";
import { AdminHeader } from "./AdminHeader";
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/store/authStore"


export function AdminLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { isAuthenticated } = useAuthStore()

  return (
    <div className="min-h-screen bg-admin-content flex">
      <AdminSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <div className="flex-1 flex flex-col">
        <AdminHeader />

        <main
          className={cn("flex-grow overflow-y-auto h-[calc(90vh-5rem)] pt-8 min-w-0")}
        >
          <Outlet />
        </main>
      </div>




    </div>
  );
}