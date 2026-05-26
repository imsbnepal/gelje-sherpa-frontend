import React, { useState, useEffect } from "react";
import {
  TreePine,
  Building2,
  Users,
  DollarSign,
  Calendar,
  Landmark,
  TrendingUp,
  Activity,
  X,
} from "lucide-react";
import { getUserActivityStats } from "@/api/user";

interface UserStatsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  userName: string;
}

interface UserStats {
  familyTree: number;
  orgTree: number;
  group: number;
  finance: number;
  event: number;
  heritage: number;
}

const statConfigs = [
  {
    key: "familyTree" as keyof UserStats,
    label: "Family Trees",
    icon: TreePine,
    gradient: "from-emerald-500 to-teal-600",
    bgColor: "bg-emerald-50",
    iconColor: "text-emerald-600",
  },
  {
    key: "orgTree" as keyof UserStats,
    label: "Organization Trees",
    icon: Building2,
    gradient: "from-blue-500 to-cyan-600",
    bgColor: "bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    key: "group" as keyof UserStats,
    label: "Groups",
    icon: Users,
    gradient: "from-purple-500 to-pink-600",
    bgColor: "bg-purple-50",
    iconColor: "text-purple-600",
  },
  {
    key: "finance" as keyof UserStats,
    label: "Financial Records",
    icon: DollarSign,
    gradient: "from-yellow-500 to-orange-600",
    bgColor: "bg-yellow-50",
    iconColor: "text-yellow-600",
  },
  {
    key: "event" as keyof UserStats,
    label: "Events",
    icon: Calendar,
    gradient: "from-rose-500 to-red-600",
    bgColor: "bg-rose-50",
    iconColor: "text-rose-600",
  },
  {
    key: "heritage" as keyof UserStats,
    label: "Heritage Items",
    icon: Landmark,
    gradient: "from-amber-500 to-orange-600",
    bgColor: "bg-amber-50",
    iconColor: "text-amber-600",
  },
];

export const UserStatsModal: React.FC<UserStatsModalProps> = ({
  open,
  onOpenChange,
  userId,
  userName,
}) => {
  const [stats, setStats] = useState<UserStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && userId) {
      fetchUserStats();
    }
  }, [open, userId]);

  const fetchUserStats = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getUserActivityStats(userId);
      setStats(data);
    } catch (err) {
      setError("Failed to load user statistics");
      console.error("Error fetching user stats:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const totalItems = stats
    ? Object.values(stats).reduce((sum, val) => sum + val, 0)
    : 0;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm"
        onClick={() => onOpenChange(false)}
      />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-5 z-10 rounded-t-2xl">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {userName}'s Activity
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  Overview of user contributions and data
                </p>
              </div>
            </div>
            <button
              onClick={() => onOpenChange(false)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="relative">
                <div className="animate-spin rounded-full h-14 w-14 border-4 border-gray-200 border-t-blue-600"></div>
              </div>
              <span className="text-gray-600 font-medium mt-4">
                Loading statistics...
              </span>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="p-4 bg-red-50 rounded-full mb-4">
                <Activity className="h-10 w-10 text-red-500" />
              </div>
              <span className="text-red-600 font-medium text-lg">{error}</span>
              <button
                onClick={fetchUserStats}
                className="mt-4 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
              >
                Try Again
              </button>
            </div>
          ) : stats ? (
            <div className="space-y-6">
              {/* Summary Card */}
              <div className="p-6 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 rounded-2xl shadow-lg border border-purple-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1.5">
                      Total Items Created
                    </p>
                    <p className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                      {totalItems}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      Across all categories
                    </p>
                  </div>
                  <div className="p-4 bg-white bg-opacity-80 rounded-2xl shadow-md">
                    <TrendingUp className="w-12 h-12 text-blue-600" />
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {statConfigs.map(
                  ({
                    key,
                    label,
                    icon: Icon,
                    gradient,
                    bgColor,
                    iconColor,
                  }) => {
                    const value = stats[key];
                    const percentage =
                      totalItems > 0 ? (value / totalItems) * 100 : 0;

                    return (
                      <div
                        key={key}
                        className="group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer border border-gray-100 rounded-xl overflow-hidden relative bg-white"
                      >
                        <div className="p-5 relative z-10">
                          <div className="flex items-start justify-between mb-4">
                            <div
                              className={`p-3 rounded-xl ${bgColor} group-hover:scale-110 transition-transform duration-300 shadow-sm`}
                            >
                              <Icon className={`w-6 h-6 ${iconColor}`} />
                            </div>
                            <div className="text-right">
                              <p className="text-3xl font-bold text-gray-900">
                                {value}
                              </p>
                              <p className="text-xs text-gray-400 mt-1">
                                items
                              </p>
                            </div>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-700 mb-2.5">
                              {label}
                            </p>
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full bg-gradient-to-r ${gradient} transition-all duration-700 ease-out rounded-full`}
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <p className="text-xs text-gray-500 mt-1.5 font-medium">
                              {percentage > 0
                                ? `${percentage.toFixed(1)}% of total activity`
                                : "No data yet"}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
