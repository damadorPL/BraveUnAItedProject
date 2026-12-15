import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const PaginationControls: React.FC<PaginationControlsProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center space-x-1">
      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        className="px-2.5 py-1 bg-white dark:bg-[#1E1C1A] border border-slate-200 dark:border-[#383431] rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#2C2927] disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center space-x-0.5 cursor-pointer"
      >
        <ChevronLeft className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Poprzednia</span>
      </button>

      <div className="flex items-center space-x-1">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
          <button
            key={pageNum}
            type="button"
            onClick={() => onPageChange(pageNum)}
            className={`w-7 h-7 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              currentPage === pageNum
                ? "bg-[#FFB200] text-[#2D2A28] shadow-xs"
                : "bg-white dark:bg-[#1E1C1A] border border-slate-200 dark:border-[#383431] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#2C2927]"
            }`}
          >
            {pageNum}
          </button>
        ))}
      </div>

      <button
        type="button"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        className="px-2.5 py-1 bg-white dark:bg-[#1E1C1A] border border-slate-200 dark:border-[#383431] rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#2C2927] disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center space-x-0.5 cursor-pointer"
      >
        <span className="hidden sm:inline">Następna</span>
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
