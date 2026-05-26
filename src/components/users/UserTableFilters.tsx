import React, { useState } from "react";
import { Search, Filter, Users, CalendarDays, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { format, parseISO, isValid } from "date-fns";

interface UserTableFiltersProps {
  searchByName: string;
  setSearchByName: (value: string) => void;
  searchByRole: string;
  setSearchByRole: (value: string) => void;
  selectedType: string;
  setSelectedType: (value: string) => void;
  onShowSuspended: () => void;
  onAddUser: () => void;
  onSearchByDateRange: (
    dateType: string,
    startDate: string,
    endDate: string,
  ) => void;
}

const userStatus = [
  "All",
  "Active",
  "Suspended",
  "Deleted",
  "Verified",
  "Unverified",
];

const UserTableFilters: React.FC<UserTableFiltersProps> = ({
  searchByName,
  setSearchByName,
  searchByRole,
  setSearchByRole,
  selectedType,
  setSelectedType,
  onShowSuspended,
  onAddUser,
  onSearchByDateRange,
}) => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [dateFilterType, setDateFilterType] = useState("createdAt");

  const [startFocused, setStartFocused] = useState(false);
  const [endFocused, setEndFocused] = useState(false);

  const handleSearch = () => {
    if (isValidFullDate(startDate) || isValidFullDate(endDate)) {
      onSearchByDateRange(dateFilterType, startDate, endDate);
    }
  };

  const handleClear = () => {
    setStartDate("");
    setEndDate("");
  };

  const isValidFullDate = (dateStr: string) =>
    /^\d{4}-\d{2}-\d{2}$/.test(dateStr) && isValid(parseISO(dateStr));

  const formatDisplayDate = (dateStr: string) =>
    isValidFullDate(dateStr) ? format(parseISO(dateStr), "dd MMM yyyy") : "";

  // Auto-format as user types only digits
  const handleDateChange = (
    value: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
  ) => {
    const digits = value.replace(/\D/g, "").slice(0, 8);
    let formatted = "";
    if (digits.length > 6) {
      formatted = `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(
        6,
      )}`;
    } else if (digits.length > 4) {
      formatted = `${digits.slice(0, 4)}-${digits.slice(4)}`;
    } else {
      formatted = digits;
    }
    setter(formatted);
  };

  const hasDateRange = startDate || endDate;

  return (
    <Card className="shadow-lg border-0 mb-6">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                User Management
              </h2>
              <p className="text-sm text-gray-500">
                Manage your users and their permissions
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={onShowSuspended}
            className="bg-yellow-50 border-yellow-200 text-yellow-700 hover:bg-yellow-100 hover:border-yellow-300"
          >
            <Users className="h-4 w-4 mr-2" />
            Suspended Users
          </Button>
        </div>

        {/* Filters */}
        <div className="space-y-4">
          {/* Name, Role, Status */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name..."
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={searchByName}
                onChange={(e) => setSearchByName(e.target.value)}
              />
            </div>

            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by role..."
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={searchByRole}
                onChange={(e) => setSearchByRole(e.target.value)}
              />
            </div>

            <div className="relative">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
              >
                {userStatus.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <svg
                  className="w-4 h-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>
          </div>

          
        </div>
      </div>
    </Card>
  );
};

export default UserTableFilters;
