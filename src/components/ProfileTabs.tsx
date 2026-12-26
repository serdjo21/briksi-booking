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
  borderClass: string;
  badgeClass: string;
};

const STATUS_CONFIG: Record<BookingStatus, StatusConfig> = {
  PENDING: {
    label: "Čeka potvrdu",
    borderClass: "border-l-amber-500",
    badgeClass: "bg-amber-500",
  },
  CONFIRMED: {
    label: "Potvrđeno",
    borderClass: "border-l-emerald-500",
    badgeClass: "bg-emerald-500",
  },
  COMPLETED: {
    label: "Završeno",
    borderClass: "border-l-neutral-400",
    badgeClass: "bg-neutral-400",
  },
  CANCELLED: {
    label: "Otkazano",
    borderClass: "border-l-danger",
    badgeClass: "bg-danger",
  },
};

export function ProfileTabs({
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
      <div className="border-b border-neutral-200">
        <div className="flex">
          {TAB_ORDER.map((key) => {
            const isActive = key === active;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActive(key)}
                className={`flex-1 py-3 text-[0.62rem] tracking-[0.2em] uppercase font-semibold transition-colors relative ${
                  isActive ? "text-black" : "text-neutral-400"
                }`}
              >
                {TAB_LABELS[key]}
                {counts[key] > 0 ? (
                  <span
                    className={`ml-1.5 tabular-nums ${
                      isActive ? "text-danger" : ""
                    }`}
                  >
                    {counts[key]}
                  </span>
                ) : null}
                {isActive ? (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-danger" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {current.length === 0 ? (
        <EmptyState tab={active} />
      ) : (
        <div>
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
    <div
      className={`border-b border-neutral-200 border-l-4 ${cfg.borderClass} px-6 py-4`}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1 min-w-0">
          <p className="font-bold text-black">{formatBookingDate(date)}</p>
          <p className="text-sm text-neutral-500 mt-0.5">
            {booking.startTime} – {booking.endTime}
          </p>
        </div>
        <span
          className={`text-[0.55rem] uppercase tracking-wider font-bold text-white px-2 py-1 shrink-0 ${cfg.badgeClass}`}
        >
          {cfg.label}
        </span>
      </div>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-neutral-100">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-black truncate">
            {booking.services.name}
          </p>
          <p className="text-xs text-neutral-500 mt-0.5">
            {booking.services.durationMinutes} min
          </p>
        </div>
        <p className="font-bold text-black tabular-nums shrink-0 ml-3">
          {formatPrice(booking.services.price)} RSD
        </p>
      </div>

      {booking.note ? (
        <p className="text-xs text-neutral-500 mt-3 pt-3 border-t border-neutral-100 italic">
          &ldquo;{booking.note}&rdquo;
        </p>
      ) : null}
    </div>
  );
}

function EmptyState({ tab }: { tab: TabKey }) {
  const messages: Record<TabKey, { title: string; sub: string; cta: boolean }> = {
    upcoming: {
      title: "Nemaš predstojeće termine.",
      sub: "Zakaži svoj sledeći dolazak.",
      cta: true,
    },
    past: {
      title: "Još nema prošlih termina.",
      sub: "Tvoje završene posete će se pojaviti ovde.",
      cta: false,
    },
    cancelled: {
      title: "Nema otkazanih termina.",
      sub: "Otkazane rezervacije će biti prikazane ovde.",
      cta: false,
    },
  };

  const msg = messages[tab];

  return (
    <div className="px-6 py-12 text-center">
      <Calendar
        className="w-10 h-10 text-neutral-300 mx-auto mb-3"
        strokeWidth={1.5}
      />
      <p className="text-black font-semibold">{msg.title}</p>
      <p className="text-sm text-neutral-500 mt-1">{msg.sub}</p>
      {msg.cta ? (
        <Link
          href="/zakazi"
          className="inline-block mt-6 bg-ink text-canvas border border-ink hover:bg-transparent hover:text-ink px-6 py-3 font-semibold uppercase tracking-wider text-xs transition-colors"
        >
          Zakaži sad
        </Link>
      ) : null}
    </div>
  );
}