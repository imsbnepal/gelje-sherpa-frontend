import React from "react";
import {
  Users,
  UserCheck,
  UserX,
  Shield,
  Crown,
  Ban,
  Mail,
} from "lucide-react";
import { Card } from "@/components/ui/card";

interface UserStats {
  total: number;
  active: number;
  suspended: number;
  verified: number;
  admins: number;
  superAdmins: number;
}

interface UserStatsCardsProps {
  stats: UserStats;
  isLoading?: boolean;
}

const UserStatsCards: React.FC<UserStatsCardsProps> = ({
  stats,
  isLoading = false,
}) => {
  const statsCards = [
    {
      title: "Total Users",
      value: stats.total,
      icon: Users,
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50",
      iconColor: "text-blue-600",
      change: "+12%",
      changeType: "positive" as const,
    },
    {
      title: "Active Users",
      value: stats.active,
      icon: UserCheck,
      color: "from-green-500 to-green-600",
      bgColor: "bg-green-50",
      iconColor: "text-green-600",
      change: "+8%",
      changeType: "positive" as const,
    },
    {
      title: "Verified Users",
      value: stats.verified,
      icon: Shield,
      color: "from-purple-500 to-purple-600",
      bgColor: "bg-purple-50",
      iconColor: "text-purple-600",
      change: "+15%",
      changeType: "positive" as const,
    },
    {
      title: "Suspended",
      value: stats.suspended,
      icon: Ban,
      color: "from-yellow-500 to-yellow-600",
      bgColor: "bg-yellow-50",
      iconColor: "text-yellow-600",
      change: "-5%",
      changeType: "negative" as const,
    },
    {
      title: "Administrators",
      value: stats.admins,
      icon: Crown,
      color: "from-orange-500 to-orange-600",
      bgColor: "bg-orange-50",
      iconColor: "text-orange-600",
      change: "+2%",
      changeType: "positive" as const,
    },
    {
      title: "Super Admins",
      value: stats.superAdmins,
      icon: UserX,
      color: "from-red-500 to-red-600",
      bgColor: "bg-red-50",
      iconColor: "text-red-600",
      change: "0%",
      changeType: "neutral" as const,
    },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
        {Array.from({ length: 6 }).map((_, index) => (
          <Card key={index} className="p-6 animate-pulse">
            <div className="flex items-center justify-between">
              <div>
                <div className="h-4 bg-gray-200 rounded mb-2 w-20"></div>
                <div className="h-8 bg-gray-200 rounded w-16"></div>
              </div>
              <div className="h-12 w-12 bg-gray-200 rounded-lg"></div>
            </div>
            <div className="mt-4">
              <div className="h-3 bg-gray-200 rounded w-12"></div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
      {statsCards.map((card, index) => {
        const IconComponent = card.icon;
        return (
          <Card
            key={index}
            className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            {/* Gradient background */}
            <div
              className={`absolute inset-0 bg-gradient-to-br ${card.color} opacity-5`}
            ></div>

            <div className="relative p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    {card.title}
                  </p>
                  <p className="text-3xl font-bold text-gray-900">
                    {card.value.toLocaleString()}
                  </p>
                </div>
                <div className={`${card.bgColor} p-3 rounded-lg`}>
                  <IconComponent className={`h-6 w-6 ${card.iconColor}`} />
                </div>
              </div>

              <div className="mt-4 flex items-center">
                <span
                  className={`text-xs font-semibold px-2 py-1 rounded-full ${
                    card.changeType === "positive"
                      ? "bg-green-100 text-green-800"
                      : card.changeType === "negative"
                      ? "bg-red-100 text-red-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {card.change}
                </span>
                <span className="text-xs text-gray-500 ml-2">
                  vs last month
                </span>
              </div>
            </div>

            {/* Subtle border gradient */}
            <div
              className={`absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r ${card.color}`}
            ></div>
          </Card>
        );
      })}
    </div>
  );
};

export default UserStatsCards;
