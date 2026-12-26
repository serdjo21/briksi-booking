"use client";

import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import type { EventClickArg } from "@fullcalendar/core";
import type { BookingWithRelations, BlockedSlot } from "@/data/admin/bookings";

type Props = {
  bookings: BookingWithRelations[];
  blocks: BlockedSlot[];
  onBookingClick: (id: string) => void;
};

const STATUS_BG: Record<string, string> = {
  PENDING:   "#fbbf24",
  CONFIRMED: "#10b981",
  CANCELLED: "#ef4444",
  COMPLETED: "#3b82f6",
};

const STATUS_BORDER: Record<string, string> = {
  PENDING:   "#92400e",
  CONFIRMED: "#065f46",
  CANCELLED: "#7f1d1d",
  COMPLETED: "#1e3a8a",
};

const STATUS_TEXT: Record<string, string> = {
  PENDING:   "#ffffff",
  CONFIRMED: "#ffffff",
  CANCELLED: "#ffffff",
  COMPLETED: "#ffffff",
};

// Boje za blokirana vremena — siva sa diagonal pattern feel
const BLOCK_BG = "#737373";
const BLOCK_BORDER = "#404040";
const BLOCK_TEXT = "#ffffff";

export function BookingsCalendar({ bookings, blocks, onBookingClick }: Props) {
  
  // Pretvori rezervacije u FullCalendar event format
  const bookingEvents = bookings.map((b) => {
    const dateStr = new Date(b.date).toISOString().split("T")[0];
    const start = `${dateStr}T${b.startTime}:00`;
    const end = `${dateStr}T${b.endTime}:00`;
    
    return {
      id: `booking-${b.id}`,
      title: `${b.firstName} ${b.lastName} · ${b.services.name}`,
      start,
      end,
      backgroundColor: STATUS_BG[b.status],
      borderColor: STATUS_BORDER[b.status],
      textColor: STATUS_TEXT[b.status],
      extendedProps: {
        type: "booking" as const,
        bookingId: b.id,
      },
    };
  });
  
  // Pretvori blokove u FullCalendar event format
  const blockEvents = blocks.map((b) => {
    const dateStr = new Date(b.date).toISOString().split("T")[0];
    const start = `${dateStr}T${b.startTime}:00`;
    const end = `${dateStr}T${b.endTime}:00`;
    const isFullDay = b.startTime === "00:00" && b.endTime === "23:59";
    
    return {
      id: `block-${b.id}`,
      title: isFullDay 
        ? `🚫 ${b.reason || "Blokirano"}`
        : `🚫 ${b.reason || "Blokirano"}`,
      start,
      end,
      backgroundColor: BLOCK_BG,
      borderColor: BLOCK_BORDER,
      textColor: BLOCK_TEXT,
      classNames: ["blocked-event"],
      extendedProps: {
        type: "block" as const,
      },
    };
  });
  
  // Sve eventi spojeni
  const events = [...bookingEvents, ...blockEvents];
  
  const handleEventClick = (info: EventClickArg) => {
    const type = info.event.extendedProps.type;
    
    // Klik na blok ne otvara panel (panel je samo za rezervacije)
    if (type === "block") {
      // Možeš dodati toast ili neku drugu akciju ako treba
      return;
    }
    
    const bookingId = info.event.extendedProps.bookingId as string;
    onBookingClick(bookingId);
  };
  
  return (
    <div className="bg-white rounded-xl border border-neutral-200 p-4 admin-calendar">
      
      {/* Legenda */}
      <div className="flex flex-wrap items-center gap-3 mb-4 pb-3 border-b border-neutral-100">
        <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
          Legenda:
        </span>
        <LegendItem color="#10b981" label="Potvrđeno" />
        <LegendItem color="#fbbf24" label="Na čekanju" />
        <LegendItem color="#3b82f6" label="Završeno" />
        <LegendItem color="#ef4444" label="Otkazano" />
        <LegendItem color={BLOCK_BG} label="Blokirano" striped />
      </div>
      
      <FullCalendar
        plugins={[timeGridPlugin, interactionPlugin]}
        initialView="timeGridWeek"
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "timeGridWeek,timeGridDay",
        }}
        buttonText={{
          today: "Danas",
          week: "Nedelja",
          day: "Dan",
        }}
        events={events}
        eventClick={handleEventClick}
        slotMinTime="08:00:00"
        slotMaxTime="22:00:00"
        slotDuration="00:30:00"
        allDaySlot={false}
        nowIndicator={true}
        firstDay={1}
        locale="sr-Latn"
        height="auto"
        weekends={true}
        eventTimeFormat={{
          hour: "2-digit",
          minute: "2-digit",
          meridiem: false,
          hour12: false,
        }}
        slotLabelFormat={{
          hour: "2-digit",
          minute: "2-digit",
          meridiem: false,
          hour12: false,
        }}
        dayHeaderFormat={{ weekday: "short", day: "numeric" }}
      />
    </div>
  );
}

// ─────── Legend item ───────

function LegendItem({ color, label, striped = false }: { color: string; label: string; striped?: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      <span 
        className="w-3 h-3 rounded-sm border"
        style={{ 
          backgroundColor: color,
          borderColor: color,
          backgroundImage: striped 
            ? "repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(255,255,255,0.3) 2px, rgba(255,255,255,0.3) 4px)"
            : undefined,
        }}
      />
      <span className="text-xs text-neutral-600">{label}</span>
    </div>
  );
}