import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/components/ui/use-toast";
import { User } from "@/types/user";
import { searchUsers } from "@/api/user";

export const useUserSearch = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState(searchQuery);
  const [allResults, setAllResults] = useState<User[]>([]);
  const [nextToken, setNextToken] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const desktopSearchContainerRef = useRef<HTMLDivElement>(null); // Desktop search container
  const mobileSearchContainerRef = useRef<HTMLDivElement>(null); // Mobile search container
  const { toast } = useToast();

  // Debounce search query
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Reset results when query changes
  useEffect(() => {
    if (!debouncedQuery) {
      setAllResults([]);
      setNextToken(null);
      setHasMore(false);
    }
  }, [debouncedQuery]);

  // Fixed click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Check if the click is outside both desktop and mobile search containers
      const isOutsideDesktop =
        desktopSearchContainerRef.current &&
        !desktopSearchContainerRef.current.contains(event.target as Node);

      const isOutsideMobile =
        mobileSearchContainerRef.current &&
        !mobileSearchContainerRef.current.contains(event.target as Node);

      // Only close if click is outside both containers (or if containers don't exist)
      if (isOutsideDesktop && isOutsideMobile) {
        setSearchQuery("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Fetch initial results
  const fetchInitialUsers = async (query: string) => {
    if (!query.trim()) return { users: [], next: null, hasNext: false };

    try {
      const response = await searchUsers(query);
      return {
        users: response.users.map((item: any) => ({
          id: item.id,
          name: item.name,
          username: item.username || "",
          avatar: item.picture?.url || "",
          isFollowing: item.isFollowing || false,
          isFollower: item.isFollower || false,
          isBlocked: item.isBlocked || false,
        })),
        next: response.next,
        hasNext: response.hasNext,
      };
    } catch (error) {
      console.error("Error fetching users:", error);
      throw new Error("Failed to fetch users");
    }
  };

  // Use React Query only for initial search
  const { data, isFetching, error } = useQuery({
    queryKey: ["searchUsers", debouncedQuery],
    queryFn: () => fetchInitialUsers(debouncedQuery),
    enabled: !!debouncedQuery,
  });

  // Update state when data changes
  useEffect(() => {
    if (data) {
      // setNextToken(data.next);
      setNextToken(data.next?.toString() || null);
      setHasMore(data.hasNext);
    }
  }, [data]);

  // Handle errors
  useEffect(() => {
    if (error) {
      console.error("Search error:", error);
      setAllResults([]);
      setNextToken(null);
      setHasMore(false);
    }
  }, [error]);

  // Function to load more results
  const loadMore = async () => {
    if (!nextToken || !debouncedQuery || isLoadingMore) return;

    setIsLoadingMore(true);
    try {
      // const moreData = await searchUsers(debouncedQuery, nextToken);
      const moreData = await searchUsers(debouncedQuery, parseInt(nextToken) || null);
      const newUsers = moreData.users.map((item: any) => ({
        id: item.id,
        name: item.name,
        username: item.username || "",
        avatar: item.picture?.url || "",
        isFollowing: item.isFollowing || false,
        isFollower: item.isFollower || false,
        isBlocked: item.isBlocked || false,
      }));

      // Append new users to existing results
      // setNextToken(moreData.next);
      setNextToken(moreData.next?.toString() || null);
      setHasMore(moreData.hasNext);
    } catch (error) {
      console.error("Error loading more users:", error);
      toast({
        title: "Error",
        description: "Failed to load more users. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingMore(false);
    }
  };

  // Handle API errors
  useEffect(() => {
    if (error) {
      toast({
        title: "Error",
        description: "Failed to fetch users. Please try again.",
        variant: "destructive",
      });
    }
  }, [error, toast]);

  // Get initials for avatar fallback
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return {
    searchQuery,
    setSearchQuery,
    searchResults: allResults,
    isFetching: isFetching || isLoadingMore,
    searchInputRef,
    desktopSearchContainerRef, // Export desktop ref
    mobileSearchContainerRef, // Export mobile ref
    getInitials,
    loadMore,
    hasMore,
  };
};
