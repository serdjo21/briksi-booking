"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar } from "lucide-react";
import { formatBookingDate, formatPrice } from "@/lib/format";

type BookingStatus = "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";

type Booking = {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  note: string | null;
  services: {
    name: string;
    durationMinutes: number;
    price: string;
  };
};

type TabKey = "upcoming" | "past" | "cancelled";

const TAB_LABELS: Record<TabKey, string> = {
  upcoming: "Predstojeće",
  past: "Prošle",
  cancelled: "Otkazane",
};

const TAB_ORDER: TabKey[] = ["upcoming", "past", "cancelled"];

type StatusConfig = {
  label: string;
  badgeClass: string;
};

const STATUS_CONFIG: Record<BookingStatus, StatusConfig> = {
  PENDING: {
    label: "Čeka potvrdu",
    badgeClass: "bg-warn/15 text-warn border border-warn/30",
  },
  CONFIRMED: {
    label: "Potvrđeno",
    badgeClass: "bg-ok/15 text-ok border border-ok/30",
  },
  COMPLETED: {
    label: "Završeno",
    badgeClass: "bg-surface text-ink-dim border border-line",
  },
  CANCELLED: {
    label: "Otkazano",
    badgeClass: "bg-ferrari/15 text-ferrari border border-ferrari/30",
  },
};

export function BookingTabs({
  upcoming,
  past,
  cancelled,
}: {
  upcoming: Booking[];
  past: Booking[];
  cancelled: Booking[];
}) {
  const [active, setActive] = useState<TabKey>("upcoming");

  const counts: Record<TabKey, number> = {
    upcoming: upcoming.length,
    past: past.length,
    cancelled: cancelled.length,
  };

  const lists: Record<TabKey, Booking[]> = {
    upcoming,
    past,
    cancelled,
  };

  const current = lists[active];

  return (
    <div>
      {/* Pill segmented control */}
      <div className="px-6 mb-6">
        <div className="bg-surface border border-line rounded-full p-1 flex">
          {TAB_ORDER.map((key) => {
            const isActive = key === active;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActive(key)}
                className={`flex-1 py-2 text-[0.6rem] tracking-[0.2em] uppercase font-semibold transition-all rounded-full ${
                  isActive
                    ? "bg-ink text-canvas"
                    : "text-ink-dim hover:text-ink-muted"
                }`}
              >
                {TAB_LABELS[key]}
                {counts[key] > 0 ? (
                  <span className="ml-1.5 tabular-nums">
                    {counts[key]}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* List */}
      {current.length === 0 ? (
        <EmptyState tab={active} />
      ) : (
        <div className="px-6 space-y-3">
          {current.map((b) => (
            <BookingCard key={b.id} booking={b} />
          ))}
        </div>
      )}
    </div>
  );
}

function BookingCard({ booking }: { booking: Booking }) {
  const cfg = STATUS_CONFIG[booking.status];
  const date = new Date(booking.date);

  return (
    <div className="bg-surface border border-line rounded-2xl p-5">
      {/* Header sa datumom i status badge */}
      <div className="flex items-start justify-between gap-3 mb-4 pb-4 border-b border-dashed border-line">
        <div className="flex-1 min-w-0">
          <p className="text-lg font-bold tracking-tight text-ink leading-tight">
            {formatBookingDate(date)}
          </p>
          <p className="text-xs text-ink-muted tabular-nums mt-1">
            {booking.startTime} — {booking.endTime}
          </p>
        </div>
        <span
          className={`text-[0.55rem] uppercase tracking-[0.15em] font-bold px-2.5 py-1 rounded-full shrink-0 ${cfg.badgeClass}`}
        >
          {cfg.label}
        </span>
      </div>

      {/* Service info */}
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-ink truncate">
            {booking.services.name}
          </p>
          <p className="text-[0.6rem] uppercase tracking-[0.15em] text-ink-dim mt-1 font-semibold">
            {booking.services.durationMinutes} min
          </p>
        </div>
        <div className="flex items-baseline gap-1.5 shrink-0 ml-3">
          <p className="font-bold text-ink tabular-nums">
            {formatPrice(booking.services.price)}
          </p>
          <p className="text-[0.6rem] uppercase tracking-[0.15em] text-ink-dim font-semibold">
            RSD
          </p>
        </div>
      </div>

      {/* Napomena */}
      {booking.note ? (
        <p className="text-xs text-ink-muted mt-4 pt-4 border-t border-dashed border-line italic">
          &ldquo;{booking.note}&rdquo;
        </p>
      ) : null}
    </div>
  );
}

function EmptyState({ tab }: { tab: TabKey }) {
  const messages: Record<TabKey, { title: string; sub: string; cta: boolean }> = {
    upcoming: {
      title: "Nemate predstojećih rezervacija",
      sub: "Rezervišite svoju narednu posetu jednim klikom.",
      cta: true,
    },
    past: {
      title: "Nemate prošlih rezervacija",
      sub: "Vaše završene posete biće prikazane ovde.",
      cta: false,
    },
    cancelled: {
      title: "Nemate otkazanih rezervacija",
      sub: "Otkazane rezervacije biće prikazane ovde.",
      cta: false,
    },
  };

  const msg = messages[tab];

  return (
    <div className="px-6 py-12 text-center">
      <div className="inline-flex w-14 h-14 rounded-full bg-surface border border-line items-center justify-center mb-5">
        <Calendar className="w-6 h-6 text-ink-dim" strokeWidth={1.5} />
      </div>
      <p className="text-ink font-semibold">{msg.title}</p>
      <p className="text-sm text-ink-muted mt-2">{msg.sub}</p>
      {msg.cta ? (
        <Link
          href="/zakazi"
          className="inline-block mt-6 bg-ferrari hover:bg-ferrari-dark text-white px-8 py-3 font-semibold uppercase tracking-[0.15em] text-xs transition-colors rounded-full"
        >
          Zakažite termin
        </Link>
      ) : null}
    </div>
  );
}