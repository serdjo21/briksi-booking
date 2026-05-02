"use client";

import { Search } from "lucide-react";
import type { BookingStatus } from "@/generated/prisma/client";

type Props = {
  search: string;
  onSearchChange: (v: string) => void;
  status: BookingStatus | "ALL";
  onStatusChange: (v: BookingStatus | "ALL") => void;
  dateRange: "today" | "week" | "month" | "all" | "past";
  onDateRangeChange: (v: "today" | "week" | "month" | "all" | "past") => void;
};

export function BookingsFilters({
  search, onSearchChange,
  status, onStatusChange,
  dateRange, onDateRangeChange,
}: Props) {
  return (
    <div className="bg-white rounded-xl border border-neutral-200 p-4 mb-4 
                    flex flex-col md:flex-row gap-3">
      
      {/* Search */}
      <div className="relative flex-1">
        <Search 
          size={16} 
          className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" 
        />
        <input
             type="text"
             value={search}
             onChange={(e) => onSearchChange(e.target.value)}
             placeholder="Pretraži po imenu, telefonu, email-u..."
             className="w-full pl-10 pr-4 py-2 text-sm border border-neutral-200 rounded-lg
             text-neutral-900 placeholder:text-neutral-400 bg-white
             focus:outline-none focus:border-neutral-400 transition-colors"
          />
      </div>
      
      {/* Status filter */}
      <select
        value={status}
        onChange={(e) => onStatusChange(e.target.value as BookingStatus | "ALL")}
        className="px-4 py-2 text-sm border border-neutral-200 rounded-lg bg-white
                   focus:outline-none focus:border-neutral-400 cursor-pointer min-w-[140px] text-neutral-900"
      >
        <option value="ALL">Svi statusi</option>
        <option value="PENDING">Na čekanju</option>
        <option value="CONFIRMED">Potvrđeno</option>
        <option value="CANCELLED">Otkazano</option>
        <option value="COMPLETED">Završeno</option>
      </select>
      
      {/* Date range */}
      <select
        value={dateRange}
        onChange={(e) => onDateRangeChange(e.target.value as Props["dateRange"])}
        className="px-4 py-2 text-sm border border-neutral-200 rounded-lg bg-white
                   focus:outline-none focus:border-neutral-400 cursor-pointer min-w-[140px] text-neutral-900"
      >
        <option value="all">Sve</option>
        <option value="today">Danas</option>
        <option value="week">Sledećih 7 dana</option>
        <option value="month">Sledećih 30 dana</option>
        <option value="past">Prošle</option>
      </select>
      
    </div>
  );
}