"use client";

import { useState, useEffect, useMemo } from "react";
import { BookingsFilters } from "@/components/admin/BookingsFilters";
import { BookingsTable } from "@/components/admin/BookingsTable";
import { BookingsCalendar } from "@/components/admin/BookingsCalendar";
import { BookingDetailPanel } from "@/components/admin/BookingDetailPanel";
import { ViewToggle } from "@/components/admin/ViewToggle";
import type { BookingWithRelations, BlockedSlot } from "@/data/admin/bookings";
import type { BookingStatus } from "@/generated/prisma/client";

type Props = {
  initialBookings: BookingWithRelations[];
  initialBlocks: BlockedSlot[];
};

export function BookingsListClient({ initialBookings, initialBlocks }: Props) {
  const [view, setView] = useState<"list" | "calendar">("calendar");
  const [isMobile, setIsMobile] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<BookingStatus | "ALL">("ALL");
  const [dateRange, setDateRange] = useState<"today" | "week" | "month" | "all" | "past">("all");
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  
  // Detect mobile — kalendar je samo desktop
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);
  
  // Effective view — na mobilnom uvijek lista
  const effectiveView = isMobile ? "list" : view;
  
  const filtered = useMemo(() => {
    let result = initialBookings;
    
    if (status !== "ALL") {
      result = result.filter(b => b.status === status);
    }
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (dateRange === "today") {
      result = result.filter(b => {
        const d = new Date(b.date);
        d.setHours(0, 0, 0, 0);
        return d.getTime() === today.getTime();
      });
    } else if (dateRange === "week") {
      const weekEnd = new Date(today);
      weekEnd.setDate(today.getDate() + 7);
      result = result.filter(b => {
        const d = new Date(b.date);
        return d >= today && d <= weekEnd;
      });
    } else if (dateRange === "month") {
      const monthEnd = new Date(today);
      monthEnd.setDate(today.getDate() + 30);
      result = result.filter(b => {
        const d = new Date(b.date);
        return d >= today && d <= monthEnd;
      });
    } else if (dateRange === "past") {
      result = result.filter(b => {
        const d = new Date(b.date);
        return d < today;
      });
    }
    
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(b =>
        b.firstName.toLowerCase().includes(q) ||
        b.lastName.toLowerCase().includes(q) ||
        b.phone.includes(q) ||
        b.email.toLowerCase().includes(q)
      );
    }
    
    // Sortiranje: predstojeće (rastuće, najraniji prvi) → prošle (opadajuće, najskorije prvo)
    const upcoming = result.filter(b => {
      const d = new Date(b.date);
      d.setHours(0, 0, 0, 0);
      return d >= today;
    }).sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      if (dateA !== dateB) return dateA - dateB;
      return a.startTime.localeCompare(b.startTime);
    });
    
    const past = result.filter(b => {
      const d = new Date(b.date);
      d.setHours(0, 0, 0, 0);
      return d < today;
    }).sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      if (dateA !== dateB) return dateB - dateA;
      return b.startTime.localeCompare(a.startTime);
    });
    
    return [...upcoming, ...past];
  }, [initialBookings, search, status, dateRange]);
  
  const selectedBooking = useMemo(
    () => initialBookings.find(b => b.id === selectedBookingId) ?? null,
    [initialBookings, selectedBookingId]
  );
  
  return (
    <div>
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">Rezervacije</h1>
          <p className="text-sm text-neutral-500 mt-1">
            {effectiveView === "list" 
              ? `Prikazano ${filtered.length} od ${initialBookings.length} ukupno`
              : `${initialBookings.length} rezervacija ukupno`
            }
          </p>
        </div>
        
        {/* Toggle samo na desktopu */}
        {!isMobile && (
          <ViewToggle view={view} onChange={setView} />
        )}
      </div>
      
      {/* Filteri samo za listu */}
      {effectiveView === "list" && (
        <BookingsFilters
          search={search}
          onSearchChange={setSearch}
          status={status}
          onStatusChange={setStatus}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
        />
      )}
      
      {/* Prikaz */}
      {effectiveView === "list" ? (
        <BookingsTable 
          bookings={filtered} 
          onRowClick={(id) => setSelectedBookingId(id)}
        />
      ) : (
        <BookingsCalendar 
  bookings={initialBookings}
  blocks={initialBlocks}
  onBookingClick={(id) => setSelectedBookingId(id)}
/>
      )}
      
      {/* Detail panel */}
      <BookingDetailPanel 
        booking={selectedBooking}
        onClose={() => setSelectedBookingId(null)}
      />
    </div>
  );
}