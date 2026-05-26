import React, { useEffect, useState } from "react";
import {
  MoreHorizontal,
  Mail,
  Calendar,
  Shield,
  Eye,
  Edit,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  CheckCircle,
  XCircle,
  Ban,
  Crown,
  Clock,
  MapPin,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Import the new components we created

import UserTableFilters from "./UserTableFilters";
import { ConfirmDialog } from "../ui/confirm-dialog";

// Import actual API functions
import {
  filterUsersByName,
  getTotalUsers,
  searchUsers,
  changeUserRole,
  suspendContent,
  getUsersByDays,
  getUsersByDate,
  getUsersByDateRange,
} from "@/api/user";
import Pagination from "./Pagination";
import { UserStatsModal } from "./UserStatsModal";

const useSuspendContent = () => {
  const [isLoading, setIsLoading] = useState(false);

  const handleSuspendContent = async (
    type: "USER",
    id: string
  ): Promise<boolean> => {
    try {
      setIsLoading(true);
      await suspendContent(type, id);
      return true;
    } catch (error) {
      console.error("Failed to suspend content:", error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return { handleSuspendContent, isLoading };
};

const useAuthStore = () => ({
  user: null,
  userType: "SUPER_ADMIN",
});

// Types
interface User {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "ADMIN" | "USER";
  status: "ACTIVE" | "SUSPENDED" | "DELETED";
  verified: boolean;
  createdAt?: string;
  lastLoginAt?: string;
  picture?: { url: string };
  avatar?: string;
  location?: string;
  lastActiveAt?: string;
}

type SortField = "createdAt" | "lastLoginAt" | "lastActiveAt" | null;
type SortOrder = "asc" | "desc";

interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  hasNext: boolean;
  nextToken: number | null;
}

const getRoleBadge = (role: User["role"]) => {
  switch (role) {
    case "SUPER_ADMIN":
      return (
        <Badge className="bg-gradient-to-r from-green-600 to-green-700 text-white hover:from-green-700 hover:to-green-800 shadow-sm">
          <Crown className="w-3 h-3 mr-1" />
          Super Admin
        </Badge>
      );
    case "ADMIN":
      return (
        <Badge className="bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 shadow-sm">
          <Shield className="w-3 h-3 mr-1" />
          Admin
        </Badge>
      );
    case "USER":
      return (
        <Badge
          variant="outline"
          className="border-gray-300 text-gray-700 bg-gray-50"
        >
          User
        </Badge>
      );
    default:
      return <Badge variant="outline">Unknown</Badge>;
  }
};

const getStatusBadge = (status: User["status"]) => {
  switch (status) {
    case "ACTIVE":
      return (
        <Badge className="bg-gradient-to-r from-green-500 to-green-600 text-white shadow-sm">
          <CheckCircle className="w-3 h-3 mr-1" />
          Active
        </Badge>
      );
    case "SUSPENDED":
      return (
        <Badge className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white shadow-sm">
          <Ban className="w-3 h-3 mr-1" />
          Suspended
        </Badge>
      );
    case "DELETED":
      return (
        <Badge className="bg-gradient-to-r from-red-500 to-red-600 text-white shadow-sm">
          <XCircle className="w-3 h-3 mr-1" />
          Deleted
        </Badge>
      );
    default:
      return <Badge variant="outline">Unknown</Badge>;
  }
};

const getVerifiedBadge = (verified: boolean) => {
  return verified ? (
    <div className="flex items-center text-green-600">
      <CheckCircle className="w-4 h-4 mr-1" />
      <span className="text-sm font-medium">Verified</span>
    </div>
  ) : (
    <div className="flex items-center text-gray-400">
      <XCircle className="w-4 h-4 mr-1" />
      <span className="text-sm">Unverified</span>
    </div>
  );
};



const EnhancedUserTable: React.FC = () => {
  const [selectedType, setSelectedType] = useState("All");
  const [searchByName, setSearchByName] = useState("");
  const [searchByRole, setSearchByRole] = useState("");
  const [userData, setUserData] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalUsers, setTotalUsers] = useState<number>(0);
  const [sortField, setSortField] = useState<SortField>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 1,
    hasNext: false,
    nextToken: null,
  });
  const [pageInput, setPageInput] = useState("");
  const [debouncedName, setDebouncedName] = useState("");
  const [debouncedRole, setDebouncedRole] = useState("");
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    userId: "",
    userName: "",
  });
  const [showSuspendedUsers, setShowSuspendedUsers] = useState(false);

  const { handleSuspendContent, isLoading: isSuspending } = useSuspendContent();
  const { user: currentUser, userType } = useAuthStore();
  const isSuperAdmin = userType === "SUPER_ADMIN";

  const [searchByDays, setSearchByDays] = useState("");
  const [isDaysSearch, setIsDaysSearch] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [isDateSearch, setIsDateSearch] = useState(false);
  const [statsModal, setStatsModal] = useState({
    open: false,
    userId: "",
    userName: "",
  });

  const [isDateRangeSearch, setIsDateRangeSearch] = useState(false);
  const [dateRangeParams, setDateRangeParams] = useState<{
    type: string;
    startDate: string;
    endDate: string;
  } | null>(null);


  const fetchTotalUsers = async () => {
    try {
      const total = await getTotalUsers();
      setTotalUsers(total);
    } catch (error) {
      console.error("Failed to fetch total users:", error);
    }
  };

  const handleSuspendUser = async () => {
    try {
      const success = await handleSuspendContent("USER", confirmDialog.userId);
      if (success) {
        fetchUsers(pagination.currentPage);
      }
    } catch (error) {
      console.error("Error in handleSuspendUser:", error);
    }
    setConfirmDialog({ open: false, userId: "", userName: "" });
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
  };

  const sortUsers = (users: User[]): User[] => {
    if (!sortField) return users;
    return [...users].sort((a, b) => {
      const aValue = a[sortField];
      const bValue = b[sortField];
      if (!aValue && !bValue) return 0;
      if (!aValue) return sortOrder === "asc" ? -1 : 1;
      if (!bValue) return sortOrder === "asc" ? 1 : -1;
      const aDate = new Date(aValue).getTime();
      const bDate = new Date(bValue).getTime();
      return sortOrder === "asc" ? aDate - bDate : bDate - aDate;
    });
  };

  const formatDate = (dateString: string | undefined | null) => {
    if (!dateString) return "Never";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (error) {
      return "Invalid Date";
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-4 w-4 ml-1 text-gray-400" />;
    }
    return sortOrder === "asc" ? (
      <ArrowUp className="h-4 w-4 ml-1 text-blue-600" />
    ) : (
      <ArrowDown className="h-4 w-4 ml-1 text-blue-600" />
    );
  };

  const handleMakeAdmin = async (userId: string, userName: string) => {
    try {
      setIsLoading(true);
      await changeUserRole(userId, "ADMIN");
      fetchUsers(pagination.currentPage);
    } catch (error) {
      console.error("Failed to change user role:", error);
      setError("Failed to change user role. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleMakeUser = async (userId: string, userName: string) => {
    try {
      setIsLoading(true);
      await changeUserRole(userId, "USER");
      fetchUsers(pagination.currentPage);
    } catch (error) {
      console.error("Failed to change user role:", error);
      setError("Failed to change user role. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchByDateRange = async (
    dateType: string,
    startDate: string,
    endDate: string
  ) => {
    setIsDateRangeSearch(true);
    setDateRangeParams({ type: dateType, startDate, endDate });
    setIsLoading(true);
    setError(null);

    try {
      const response = await getUsersByDateRange(
        startDate,
        endDate,
        dateType as "createdAt" | "lastLogin" | "lastActive"
      );

      let filteredUsers = response.users;

      // Apply existing filters
      if (selectedType !== "All") {
        if (selectedType === "Verified") {
          filteredUsers = filteredUsers.filter(
            (user) => user.verified === true
          );
        } else if (selectedType === "Unverified") {
          filteredUsers = filteredUsers.filter(
            (user) => user.verified === false
          );
        } else {
          filteredUsers = filteredUsers.filter(
            (user) => user.status?.toLowerCase() === selectedType.toLowerCase()
          );
        }
      }

      if (debouncedRole.trim()) {
        filteredUsers = filteredUsers.filter((user) =>
          user.role?.toLowerCase().includes(debouncedRole.toLowerCase())
        );
      }

      const sortedUsers = sortUsers(filteredUsers);
      setUserData(sortedUsers);

      setPagination({
        currentPage: 1,
        hasNext: response.hasNext,
        nextToken: response.next,
        totalPages: response.hasNext ? 2 : 1,
      });
    } catch (err) {
      setError("Failed to fetch users by date range. Please try again.");
      console.error("Error fetching users by date range:", err);
    } finally {
      setIsLoading(false);
    }
  };

 

  // Debounce effects
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedName(searchByName), 300);
    return () => clearTimeout(timer);
  }, [searchByName]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedRole(searchByRole), 300);
    return () => clearTimeout(timer);
  }, [searchByRole]);

  const fetchUsersByDays = async (days: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const daysResponse = await getUsersByDays(days);
      let filteredUsers = daysResponse.users;

      // Apply existing filters
      if (selectedType !== "All") {
        if (selectedType === "Verified") {
          filteredUsers = filteredUsers.filter(
            (user) => user.verified === true
          );
        } else if (selectedType === "Unverified") {
          filteredUsers = filteredUsers.filter(
            (user) => user.verified === false
          );
        } else {
          filteredUsers = filteredUsers.filter(
            (user) => user.status?.toLowerCase() === selectedType.toLowerCase()
          );
        }
      }

      if (searchByRole.trim()) {
        filteredUsers = filteredUsers.filter((user) =>
          user.role?.toLowerCase().includes(searchByRole.toLowerCase())
        );
      }

      const sortedUsers = sortUsers(filteredUsers);
      setUserData(sortedUsers);

      setPagination({
        currentPage: 1,
        hasNext: false,
        nextToken: null,
        totalPages: 1,
      });
    } catch (err) {
      setError("Failed to fetch users by days. Please try again.");
      console.error("Error fetching users by days:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUsersByDate = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getUsersByDate(selectedDate);
      let filteredUsers = response;

      // Apply existing filters
      if (selectedType !== "All") {
        if (selectedType === "Verified") {
          filteredUsers = filteredUsers.filter(
            (user) => user.verified === true
          );
        } else if (selectedType === "Unverified") {
          filteredUsers = filteredUsers.filter(
            (user) => user.verified === false
          );
        } else {
          filteredUsers = filteredUsers.filter(
            (user) => user.status?.toLowerCase() === selectedType.toLowerCase()
          );
        }
      }

      if (debouncedRole.trim()) {
        filteredUsers = filteredUsers.filter((user) =>
          user.role?.toLowerCase().includes(debouncedRole.toLowerCase())
        );
      }

      const sortedUsers = sortUsers(filteredUsers);
      setUserData(sortedUsers);

      setPagination({
        currentPage: 1,
        hasNext: false,
        nextToken: null,
        totalPages: 1,
      });
    } catch (err) {
      setError("Failed to fetch users by date. Please try again.");
      console.error("Error fetching users by date:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchByDate = () => {
    if (selectedDate) {
      setIsDateSearch(true);
      fetchUsersByDate();
    }
  };

  const handleSearchByDays = () => {
    if (searchByDays.trim()) {
      setIsDaysSearch(true);
      fetchUsersByDays(parseInt(searchByDays));
    }
  };

  const fetchUsers = async (page: number) => {
    if (isDateRangeSearch && dateRangeParams) {
      // Handle date range pagination
      setIsLoading(true);
      setError(null);
      try {
        // Convert frontend page to backend next (0-based)
        const token = page > 1 ? page - 1 : null;
        const response = await getUsersByDateRange(
          dateRangeParams.startDate,
          dateRangeParams.endDate,
          dateRangeParams.type as "createdAt" | "lastLogin" | "lastActive",
          token
        );

        let filteredUsers = response.users;
        if (selectedType !== "All") {
          if (selectedType === "Verified") {
            filteredUsers = filteredUsers.filter(
              (user) => user.verified === true
            );
          } else if (selectedType === "Unverified") {
            filteredUsers = filteredUsers.filter(
              (user) => user.verified === false
            );
          } else {
            filteredUsers = filteredUsers.filter(
              (user) =>
                user.status?.toLowerCase() === selectedType.toLowerCase()
            );
          }
        }

        if (debouncedRole.trim()) {
          filteredUsers = filteredUsers.filter((user) =>
            user.role?.toLowerCase().includes(debouncedRole.toLowerCase())
          );
        }

        const sortedUsers = sortUsers(filteredUsers);
        setUserData(sortedUsers);
        setPagination({
          currentPage: page,
          hasNext: response.hasNext,
          nextToken: response.next,
          totalPages: response.hasNext ? page + 1 : page,
        });
      } catch (err) {
        setError("Failed to fetch users. Please try again.");
        console.error("Error fetching users:", err);
      } finally {
        setIsLoading(false);
      }
      return;
    }

    if (isDaysSearch) return;

    setIsLoading(true);
    setError(null);

    try {
      let response;

      if (debouncedName.trim()) {
        // For name filter, convert page to next token
        const token = page > 1 ? page - 1 : null;
        response = await filterUsersByName(debouncedName.trim(), token);
      } else {
        // For general search, pass the page directly
        response = await searchUsers("", undefined, page);
      }

      let filteredUsers = response.users;
      if (selectedType !== "All") {
        if (selectedType === "Verified") {
          filteredUsers = response.users.filter(
            (user) => user.verified === true
          );
        } else if (selectedType === "Unverified") {
          filteredUsers = response.users.filter(
            (user) => user.verified === false
          );
        } else {
          filteredUsers = response.users.filter(
            (user) => user.status?.toLowerCase() === selectedType.toLowerCase()
          );
        }
      }

      if (debouncedRole.trim()) {
        filteredUsers = filteredUsers.filter((user) =>
          user.role?.toLowerCase().includes(debouncedRole.toLowerCase())
        );
      }

      const sortedUsers = sortUsers(filteredUsers);
      setUserData(sortedUsers);

      setPagination({
        currentPage: page,
        hasNext: response.hasNext,
        nextToken: response.next,
        totalPages: response.totalPage || 1,
      });
    } catch (err) {
      setError("Failed to fetch users. Please try again.");
      console.error("Error fetching users:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTotalUsers();
  }, []);

  useEffect(() => {
    if (userData.length > 0) {
      const sortedUsers = sortUsers(userData);
      setUserData(sortedUsers);
    }
  }, [sortField, sortOrder]);

  useEffect(() => {
    setPagination((prev) => ({ ...prev, currentPage: 1, totalPages: 1 }));
    setIsDateRangeSearch(false);
    setDateRangeParams(null);
    setIsDaysSearch(false);
    setSearchByDays("");
  }, [selectedType, debouncedName, debouncedRole]);

  useEffect(() => {
    if (!isDaysSearch && !isDateRangeSearch) {
      fetchUsers(1);
    }
  }, [selectedType, debouncedName, debouncedRole]);

  const handlePageChange = (page: number) => {
    const maxAllowedPage = pagination.totalPages;
    if (
      page >= 1 &&
      page <= maxAllowedPage &&
      page !== pagination.currentPage
    ) {
      fetchUsers(page);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="space-y-6 w-full max-w-full min-w-0">

      {/* Filters */}
      <UserTableFilters
        searchByName={searchByName}
        setSearchByName={setSearchByName}
        searchByRole={searchByRole}
        setSearchByRole={setSearchByRole}
        selectedType={selectedType}
        setSelectedType={setSelectedType}
        onShowSuspended={() => setShowSuspendedUsers(true)}
        onAddUser={() => console.log("Add user clicked")}
        onSearchByDateRange={handleSearchByDateRange}
      />

      {/* Enhanced User Table */}
      <Card className="shadow-xl border-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-gray-100 bg-gray-50/50">
                <TableHead className="font-semibold text-gray-700 py-4">
                  User
                </TableHead>
                <TableHead className="font-semibold text-gray-700">
                  Role
                </TableHead>
                <TableHead className="font-semibold text-gray-700">
                  Status
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSort("createdAt")}
                    className="font-semibold text-gray-700 hover:bg-gray-100 flex items-center"
                  >
                    Created At
                    {getSortIcon("createdAt")}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSort("lastLoginAt")}
                    className="font-semibold text-gray-700 hover:bg-gray-100 flex items-center"
                  >
                    Last Login
                    {getSortIcon("lastLoginAt")}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSort("lastActiveAt" as SortField)}
                    className="font-semibold text-gray-700 hover:bg-gray-100 flex items-center"
                  >
                    Last Active
                    {getSortIcon("lastActiveAt" as SortField)}
                  </Button>
                </TableHead>
                <TableHead className="font-semibold text-gray-700">
                  Verified
                </TableHead>
             
                <TableHead className="text-right font-semibold text-gray-700">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12">
                    <div className="flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
                      <span className="text-gray-600 font-medium">
                        Loading users...
                      </span>
                      <span className="text-sm text-gray-400 mt-1">
                        Please wait while we fetch the data
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12">
                    <div className="flex flex-col items-center justify-center">
                      <XCircle className="h-12 w-12 text-red-500 mb-4" />
                      <span className="text-red-600 font-medium">{error}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-4"
                        onClick={() => fetchUsers(pagination.currentPage)}
                      >
                        Try Again
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : userData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12">
                    <div className="flex flex-col items-center justify-center">
                      <div className="p-4 bg-gray-100 rounded-full mb-4">
                        <Users className="h-8 w-8 text-gray-400" />
                      </div>
                      <span className="text-gray-600 font-medium text-lg mb-2">
                        No users found
                      </span>
                      <span className="text-sm text-gray-400">
                        Try adjusting your search criteria
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                userData.map((user, index) => (
                  <TableRow
                    key={user.id}
                    className={`hover:bg-gray-50/50 transition-all duration-200 border-b border-gray-50 ${index % 2 === 0 ? "bg-white" : "bg-gray-25"
                      }`}
                  >
                    <TableCell className="py-4">
                      <div
                        className="flex items-center space-x-4 cursor-pointer hover:bg-gray-50 rounded-lg p-2 -m-2 transition-colors"
                        onClick={() =>
                          setStatsModal({
                            open: true,
                            userId: user.id,
                            userName: user.name,
                          })
                        }
                      >
                        <div className="relative">
                          <Avatar className="w-12 h-12 border-2 border-white shadow-md">
                            <AvatarImage
                              src={user.picture?.url || user.avatar}
                              alt={user.name}
                            />
                            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-sm font-semibold">
                              {getInitials(user.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-gray-900 text-sm mb-1">
                            {user.name}
                          </p>
                          <div className="flex items-center text-gray-500 text-xs mb-1">
                            <Mail className="w-3 h-3 mr-1 flex-shrink-0" />
                            <span className="truncate">{user.email}</span>
                          </div>
                          {user.location && (
                            <div className="flex items-center text-gray-400 text-xs">
                              <MapPin className="w-3 h-3 mr-1 flex-shrink-0" />
                              <span className="truncate">{user.location}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      {getRoleBadge(user.role)}
                    </TableCell>
                    <TableCell className="py-4">
                      {getStatusBadge(user.status)}
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="flex items-center text-sm text-gray-600">
                        <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                        <div>
                          <div className="font-medium">
                            {formatDate(user.createdAt)}
                          </div>
                          {user.createdAt && (
                            <div className="text-xs text-gray-400">
                              {Math.floor(
                                (Date.now() -
                                  new Date(user.createdAt).getTime()) /
                                (1000 * 60 * 60 * 24)
                              )}{" "}
                              days ago
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="flex items-center text-sm text-gray-600">
                        <Clock className="w-4 h-4 mr-2 text-gray-400" />
                        <div>
                          <div className="font-medium">
                            {formatDate(user.lastLoginAt)}
                          </div>
                          {user.lastLoginAt && (
                            <div className="text-xs text-gray-400">
                              {Math.floor(
                                (Date.now() -
                                  new Date(user.lastLoginAt).getTime()) /
                                (1000 * 60 * 60 * 24)
                              )}{" "}
                              days ago
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="flex items-center text-sm text-gray-600">
                        <Clock className="w-4 h-4 mr-2 text-gray-400" />
                        <div>
                          <div className="font-medium">
                            {formatDate(user.lastActiveAt)}
                          </div>
                          {user.lastActiveAt && (
                            <div className="text-xs text-gray-400">
                              {Math.floor(
                                (Date.now() -
                                  new Date(user.lastActiveAt).getTime()) /
                                (1000 * 60 * 60 * 24)
                              )}{" "}
                              days ago
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      {getVerifiedBadge(user.verified)}
                    </TableCell>
                   
                    <TableCell className="text-right py-4">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 hover:bg-gray-100 rounded-full transition-colors"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="w-56 bg-white border shadow-xl rounded-lg p-2"
                        >
                          <DropdownMenuItem className="cursor-pointer hover:bg-gray-50 rounded-md px-3 py-2 text-sm">
                            <Eye className="w-4 h-4 mr-3 text-gray-500" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem className="cursor-pointer hover:bg-gray-50 rounded-md px-3 py-2 text-sm">
                            <Edit className="w-4 h-4 mr-3 text-gray-500" />
                            Edit User
                          </DropdownMenuItem>

                          <DropdownMenuSeparator className="my-2" />

                          {isSuperAdmin && user.role === "USER" && (
                            <DropdownMenuItem
                              className="cursor-pointer hover:bg-blue-50 rounded-md px-3 py-2 text-sm text-blue-600"
                              onClick={() =>
                                handleMakeAdmin(user.id, user.name)
                              }
                            >
                              <Crown className="w-4 h-4 mr-3" />
                              Make Admin
                            </DropdownMenuItem>
                          )}
                          {isSuperAdmin && user.role === "ADMIN" && (
                            <DropdownMenuItem
                              className="cursor-pointer hover:bg-orange-50 rounded-md px-3 py-2 text-sm text-orange-600"
                              onClick={() => handleMakeUser(user.id, user.name)}
                            >
                              <Crown className="w-4 h-4 mr-3" />
                              Remove Admin
                            </DropdownMenuItem>
                          )}

                          
                          <DropdownMenuItem className="cursor-pointer hover:bg-gray-50 rounded-md px-3 py-2 text-sm">
                            <Shield className="w-4 h-4 mr-3 text-gray-500" />
                            Manage Permissions
                          </DropdownMenuItem>

                          <DropdownMenuSeparator className="my-2" />

                          <DropdownMenuItem
                            className="cursor-pointer hover:bg-yellow-50 rounded-md px-3 py-2 text-sm text-yellow-600"
                            onClick={() =>
                              setConfirmDialog({
                                open: true,
                                userId: user.id,
                                userName: user.name,
                              })
                            }
                          >
                            <Ban className="w-4 h-4 mr-3" />
                            Suspend User
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Enhanced Pagination */}
        {!isLoading && !error && userData.length > 0 && (
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
            isLoading={isLoading}
            pageInput={pageInput}
            setPageInput={setPageInput}
          />
        )}
      </Card>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={confirmDialog.open}
        onOpenChange={(open) => setConfirmDialog((prev) => ({ ...prev, open }))}
        title="Suspend User"
        description={`Are you sure you want to suspend ${confirmDialog.userName}? This action can be reversed later.`}
        onConfirm={handleSuspendUser}
        isLoading={isSuspending}
        actionType="suspend"
      />

     
      {/* User Statistics Modal */}
      <UserStatsModal
        open={statsModal.open}
        onOpenChange={(open) => setStatsModal((prev) => ({ ...prev, open }))}
        userId={statsModal.userId}
        userName={statsModal.userName}
      />
    </div>
  );
};

export default EnhancedUserTable;
