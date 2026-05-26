import React, { useEffect, useState } from "react";
import { UserActivityChart, RevenueChart } from "@/components/admin/AdminChart";
import UserStatsCards from "@/components/users/UserStatsCards";
import { getTotalUsers, searchUsers } from "@/api/user";
import { User } from "@/types/user";
import FAQ from "@/components/faq/FAQ";

export default function AdminDashboard() {
  const [totalUsers, setTotalUsers] = useState<number>(0);
  const [userData, setUserData] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {
        const total = await getTotalUsers();
        setTotalUsers(total);
        
        // Fetch first page of users or an unpaginated summary if available
        const response = await searchUsers("");
        setUserData(response.users || []);
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const userStats = {
    total: totalUsers,
    active: userData.filter((u) => u.status === "ACTIVE").length,
    suspended: userData.filter((u) => u.status === "SUSPENDED").length,
    verified: userData.filter((u) => u.verified).length,
    admins: userData.filter((u) => u.role === "ADMIN").length,
    superAdmins: userData.filter((u) => u.role === "SUPER_ADMIN").length,
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="space-y-2 ml-4">
        <h1 className="text-3xl font-bold text-foreground">
          Dashboard Overview
        </h1>
      </div>

      {/* Metrics Grid */}
      <UserStatsCards stats={userStats} isLoading={isLoading} />

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* <FAQ //> */}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Feed */}
        <div className="lg:col-span-1">
          {/* <ActivityFeed /> */}
        </div>

        {/* User Table */}
        <div className="lg:col-span-2">
          {/* <UserTableFilters/> */}
        </div>
      </div>
    </div>
  );
}

