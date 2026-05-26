"use client";

import { useState, useEffect } from "react";
import  { contactUs,  getFeedbacks, replyToFeedback } from "@/api/contactfeedback";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  Search,
  Filter,
  Calendar,
  User,
  Mail,
  Phone,
  MessageSquare,
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Send, X } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { ContactAndFeedback} from "@/types/ContactFeedback";

const ContactFeedback = () => {
  const [feedbacks, setFeedbacks] = useState<ContactAndFeedback[]>([]);
  const [allFeedbacks, setAllFeedbacks] = useState<ContactAndFeedback[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [nameFilter, setNameFilter] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [sortBy, setSortBy] = useState<"name" | "createdAt">("createdAt");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyMessage, setReplyMessage] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const { toast } = useToast();

  const ITEMS_PER_PAGE = 10;

  const fetchAllFeedbacks = async () => {
    setLoading(true);
    try {
      let allData: ContactAndFeedback[] = [];
      let nextToken: string | null = null;
      let hasMore = true;

      // Fetch all data first
      while (hasMore) {
        const res = await getFeedbacks(
          false,
          nextToken || undefined
        );
        allData = [...allData, ...res.data];
        nextToken = res.next;
        hasMore = res.hasNext;
      }

      setAllFeedbacks(allData);
      applyFiltersAndPagination(allData, 1, nameFilter, sortBy, sortOrder);
    } catch (error) {
      console.error("Failed to fetch feedbacks:", error);
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersAndPagination = (
    data: ContactAndFeedback[],
    page: number,
    nameSearch: string,
    sortField: "name" | "createdAt",
    order: "asc" | "desc"
  ) => {
    // Apply name filter
    let filteredData = data;
    if (nameSearch.trim()) {
      filteredData = data.filter(
        (fb) =>
          fb.name.toLowerCase().includes(nameSearch.toLowerCase()) ||
          fb.email.toLowerCase().includes(nameSearch.toLowerCase())
      );
    }

    // Apply sorting
    filteredData.sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      if (sortField === "name") {
        aValue = a.name.toLowerCase();
        bValue = b.name.toLowerCase();
      } else {
        aValue = a.createdAt;
        bValue = b.createdAt;
      }

      if (order === "asc") {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    // Calculate pagination
    const totalItems = filteredData.length;
    const pages = Math.ceil(totalItems / ITEMS_PER_PAGE);
    setTotalPages(pages);

    // Get items for current page
    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const paginatedData = filteredData.slice(startIndex, endIndex);

    setFeedbacks(paginatedData);
    setCurrentPage(page);
  };

  const handleFilterChange = (nameSearch: string) => {
    setNameFilter(nameSearch);
    applyFiltersAndPagination(allFeedbacks, 1, nameSearch, sortBy, sortOrder);
  };

  const handleSortChange = (
    field: "name" | "createdAt",
    order: "asc" | "desc"
  ) => {
    setSortBy(field);
    setSortOrder(order);
    applyFiltersAndPagination(
      allFeedbacks,
      currentPage,
      nameFilter,
      field,
      order
    );
  };

  const handlePageChange = (page: number) => {
    applyFiltersAndPagination(
      allFeedbacks,
      page,
      nameFilter,
      sortBy,
      sortOrder
    );
  };

  const handleSendReply = async (contactId: string) => {
    if (!replyMessage.trim()) {
      toast({
        title: "Error",
        description: "Reply message cannot be empty",
        variant: "destructive",
      });
      return;
    }

    setSendingReply(true);
    try {
      await replyToFeedback(contactId, replyMessage);
      toast({
        title: "Success",
        description: "Reply sent successfully",
      });
      setReplyingTo(null);
      setReplyMessage("");
    } catch (error: any) {
      toast({
        title: "Error",
        description:
          error.response?.data?.message ||
          error.message ||
          "Failed to send reply",
        variant: "destructive",
      });
    } finally {
      setSendingReply(false);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const pages = [];
    const showPages = 5; // Show max 5 page numbers
    let startPage = Math.max(1, currentPage - Math.floor(showPages / 2));
    let endPage = Math.min(totalPages, startPage + showPages - 1);

    // Adjust start page if we're near the end
    if (endPage - startPage + 1 < showPages) {
      startPage = Math.max(1, endPage - showPages + 1);
    }

    // Previous button
    if (currentPage > 1) {
      pages.push(
        <Button
          key="prev"
          variant="outline"
          size="sm"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={loading}
        >
          Previous
        </Button>
      );
    }

    // Page numbers
    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <Button
          key={i}
          variant={currentPage === i ? "default" : "outline"}
          size="sm"
          onClick={() => handlePageChange(i)}
          disabled={loading}
        >
          {i}
        </Button>
      );
    }

    // Next button
    if (currentPage < totalPages) {
      pages.push(
        <Button
          key="next"
          variant="outline"
          size="sm"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={loading}
        >
          Next
        </Button>
      );
    }

    return (
      <div className="flex justify-center items-center gap-2 mt-6">{pages}</div>
    );
  };

  useEffect(() => {
    fetchAllFeedbacks();
  }, []);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <MessageSquare className="h-6 w-6" />
          Contact Feedback
        </h2>

        {/* Filters and Search */}
        <div className="bg-gray-50 p-4 rounded-lg mb-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by name or email..."
                value={nameFilter}
                onChange={(e) => handleFilterChange(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Sort by */}
            <Select
              value={sortBy}
              onValueChange={(value: "name" | "createdAt") =>
                handleSortChange(value, sortOrder)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="createdAt">Date Created</SelectItem>
              </SelectContent>
            </Select>

            {/* Sort order */}
            <Select
              value={sortOrder}
              onValueChange={(value: "asc" | "desc") =>
                handleSortChange(sortBy, value)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Order" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="asc">Ascending</SelectItem>
                <SelectItem value="desc">Descending</SelectItem>
              </SelectContent>
            </Select>

            {/* Results info */}
            <div className="flex items-center text-sm text-gray-600">
              <Filter className="h-4 w-4 mr-1" />
              {feedbacks.length} of {allFeedbacks.length} feedbacks
            </div>
          </div>
        </div>
      </div>

      {loading && feedbacks.length === 0 ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading feedbacks...</p>
        </div>
      ) : (
        <>
          {feedbacks.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No feedback found.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {feedbacks.map((fb) => (
                <Card
                  key={fb.id}
                  className="shadow-sm hover:shadow-md transition-shadow border-l-4 border-l-blue-500"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      {/* User Avatar */}
                      <Avatar className="h-12 w-12">
                        <AvatarImage
                          src={fb.user?.picture?.url}
                          alt={fb.name}
                        />
                        <AvatarFallback className="bg-blue-100 text-blue-700">
                          {getInitials(fb.name)}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1">
                        {/* Header */}
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <User className="h-4 w-4 text-gray-500" />
                              <span className="font-semibold text-lg">
                                {fb.name}
                              </span>
                              {fb.user?.verified && (
                                <Badge variant="secondary" className="text-xs">
                                  Verified
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-600 mb-1">
                              <div className="flex items-center gap-1">
                                <Mail className="h-3 w-3" />
                                <span>{fb.email}</span>
                              </div>
                              {fb.phone && (
                                <div className="flex items-center gap-1">
                                  <Phone className="h-3 w-3" />
                                  <span>{fb.phone}</span>
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-1 text-xs text-gray-500">
                              <Calendar className="h-3 w-3" />
                              <span>
                                Submitted on: {formatDate(fb.createdAt)}
                              </span>
                            </div>
                          </div>
                         
                        </div>

                        {/* Message */}
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <div className="flex items-start gap-2 mb-2">
                            <MessageSquare className="h-4 w-4 text-gray-500 mt-0.5" />
                            <span className="font-medium text-sm text-gray-700">
                              Message:
                            </span>
                          </div>
                          <p className="text-gray-800 leading-relaxed pl-6">
                            {fb.message}
                          </p>
                        </div>

                        {/* User Role Badge */}
                        <div className="mt-3">
                          <Badge variant="outline" className="text-xs">
                            {fb.user?.role?.replace("_", " ")}
                          </Badge>
                        </div>

                        <div className="mt-3 flex gap-2">
                         

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setReplyingTo(fb.id);
                              setReplyMessage("");
                            }}
                            className="ml-auto"
                          >
                            <Mail className="h-3 w-3 mr-1" />
                            Reply
                          </Button>
                        </div>

                        {/* Reply Input Dialog */}
                        {replyingTo === fb.id && (
                          <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium text-sm text-blue-900">
                                Reply to {fb.name}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setReplyingTo(null);
                                  setReplyMessage("");
                                }}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>

                            <Textarea
                              placeholder="Type your reply here..."
                              value={replyMessage}
                              onChange={(e) => setReplyMessage(e.target.value)}
                              className="mb-3 bg-white"
                              rows={4}
                            />

                            <div className="flex gap-2 justify-end">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setReplyingTo(null);
                                  setReplyMessage("");
                                }}
                                disabled={sendingReply}
                              >
                                Cancel
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleSendReply(fb.id)}
                                disabled={sendingReply}
                              >
                                {sendingReply ? (
                                  <>
                                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
                                    Sending...
                                  </>
                                ) : (
                                  <>
                                    <Send className="h-3 w-3 mr-1" />
                                    Send Reply
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Pagination */}
          {renderPagination()}

          {/* Page Info */}
          {totalPages > 1 && (
            <div className="text-center mt-4 text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ContactFeedback;
