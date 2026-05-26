import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
  showPageInput?: boolean;
  pageInput?: string;
  setPageInput?: (value: string) => void;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  isLoading = false,
  showPageInput = true,
  pageInput = "",
  setPageInput,
}) => {
  const maxPage = Math.max(1, totalPages);

  // Generate page numbers to show
  const getVisiblePages = () => {
    const pages = [];
    const maxVisiblePages = 7;

    if (maxPage <= maxVisiblePages) {
      // Show all pages if total pages is small
      for (let i = 1; i <= maxPage; i++) {
        pages.push(i);
      }
    } else {
      // Show smart pagination
      if (currentPage <= 4) {
        // Show first 5 pages + ellipsis + last page
        for (let i = 1; i <= 5; i++) {
          pages.push(i);
        }
        if (maxPage > 6) {
          pages.push("ellipsis");
          pages.push(maxPage);
        }
      } else if (currentPage >= maxPage - 3) {
        // Show first page + ellipsis + last 5 pages
        pages.push(1);
        if (maxPage > 6) {
          pages.push("ellipsis");
        }
        for (let i = maxPage - 4; i <= maxPage; i++) {
          pages.push(i);
        }
      } else {
        // Show first page + ellipsis + current-1, current, current+1 + ellipsis + last page
        pages.push(1);
        pages.push("ellipsis");
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push("ellipsis");
        pages.push(maxPage);
      }
    }

    return pages;
  };

  const handlePageInputSubmit = (
    e: React.KeyboardEvent<HTMLInputElement> | React.FormEvent
  ) => {
    e.preventDefault();
    if (!setPageInput) return;

    const pageNum = parseInt(pageInput);
    if (pageNum >= 1 && pageNum <= maxPage) {
      onPageChange(pageNum);
      setPageInput("");
    }
  };

  const visiblePages = getVisiblePages();

  return (
    <div className="flex items-center justify-between px-6 py-4 border-t bg-gradient-to-r from-gray-50 to-gray-100/50">
      {/* Left side - Page info and input */}
      <div className="flex items-center space-x-6">
        <div className="text-sm text-gray-700">
          Showing page{" "}
          <span className="font-semibold text-blue-600">{currentPage}</span> of{" "}
          <span className="font-semibold">{maxPage}</span>
        </div>

        {showPageInput && setPageInput && (
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Jump to:</span>
            <div className="relative">
              <input
                type="number"
                min="1"
                max={maxPage}
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                onKeyPress={(e) =>
                  e.key === "Enter" && handlePageInputSubmit(e)
                }
                className="w-20 px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder={currentPage.toString()}
              />
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={handlePageInputSubmit}
              disabled={!pageInput || isLoading}
              className="h-8 px-3 text-xs bg-white hover:bg-gray-50 border-gray-200"
            >
              Go
            </Button>
          </div>
        )}
      </div>

      {/* Right side - Navigation */}
      <div className="flex items-center space-x-1">
        {/* First page */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1 || isLoading}
          className="h-9 w-9 p-0 bg-white hover:bg-gray-50 border-gray-200 disabled:opacity-50"
          title="First page"
        >
          <ChevronsLeft className="h-4 w-4" />
        </Button>

        {/* Previous page */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1 || isLoading}
          className="h-9 w-9 p-0 bg-white hover:bg-gray-50 border-gray-200 disabled:opacity-50"
          title="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        {/* Page numbers */}
        <div className="flex items-center space-x-1 mx-2">
          {visiblePages.map((page, index) => {
            if (page === "ellipsis") {
              return (
                <span
                  key={`ellipsis-${index}`}
                  className="px-2 py-1 text-gray-400 text-sm"
                >
                  ...
                </span>
              );
            }

            const pageNum = page as number;
            const isActive = pageNum === currentPage;

            return (
              <Button
                key={pageNum}
                variant={isActive ? "default" : "outline"}
                size="sm"
                onClick={() => onPageChange(pageNum)}
                disabled={isLoading}
                className={`h-9 w-9 p-0 text-sm transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md hover:from-blue-700 hover:to-blue-800 border-0"
                    : "bg-white hover:bg-gray-50 border-gray-200 text-gray-700 hover:text-gray-900"
                }`}
                title={`Go to page ${pageNum}`}
              >
                {pageNum}
              </Button>
            );
          })}
        </div>

        {/* Next page */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= maxPage || isLoading}
          className="h-9 w-9 p-0 bg-white hover:bg-gray-50 border-gray-200 disabled:opacity-50"
          title="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>

        {/* Last page */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(maxPage)}
          disabled={currentPage === maxPage || isLoading}
          className="h-9 w-9 p-0 bg-white hover:bg-gray-50 border-gray-200 disabled:opacity-50"
          title="Last page"
        >
          <ChevronsRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default Pagination;
