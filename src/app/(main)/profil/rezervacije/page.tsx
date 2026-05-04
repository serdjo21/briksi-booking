import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { auth } from "@/../auth";
import { getUserBookings } from "@/data/db";
import { formatBookingDate, formatPrice } from "@/lib/format";
import { CancelBookingButton } from "@/components/CancelBookingButton";

export const dynamic = "force-dynamic";

export default async function RezervacijePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const { upcoming, past, cancelled } = await getUserBookings(session.user.id);

  return (
    <div className="pb-8">
      {/* Header */}
      <div className="px-6 pt-12 mb-8">
        <Link
          href="/profil"
          className="inline-flex items-center gap-1 text-[0.62rem] uppercase tracking-[0.2em] text-ink-dim font-semibold mb-3 hover:text-ink transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Profil
        </Link>
        <h1 className="text-4xl font-bold tracking-tight text-ink leading-[1.05]">
          Moje rezervacije
        </h1>
      </div>

      {/* Predstojeće */}
      <Section title="Predstojeće" empty="Nemate predstojećih rezervacija.">
        {upcoming.map((b) => (
          <BookingCard key={b.id} booking={b} canCancel />
        ))}
      </Section>

      {/* Prošle */}
      {past.length > 0 && (
        <Section title="Prošle">
          {past.map((b) => (
            <BookingCard key={b.id} booking={b} />
          ))}
        </Section>
      )}

      {/* Otkazane */}
      {cancelled.length > 0 && (
        <Section title="Otkazane">
          {cancelled.map((b) => (
            <BookingCard key={b.id} booking={b} muted />
          ))}
        </Section>
      )}
    </div>
  );
}

function Section({
  title,
  children,
  empty,
}: {
  title: string;
  children: React.ReactNode;
  empty?: string;
}) {
  const hasChildren =
    Array.isArray(children) ? children.length > 0 : Boolean(children);

  return (
    <div className="mb-8">
      <p className="px-6 text-[0.6rem] tracking-[0.25em] uppercase text-ink-dim font-semibold mb-3">
        {title}
      </p>
      {hasChildren ? (
        <div className="border-t border-line">{children}</div>
      ) : (
        empty && (
          <p className="px-6 text-sm text-ink-muted py-4">{empty}</p>
        )
      )}
    </div>
  );
}

type BookingWithService = Awaited<ReturnType<typeof getUserBookings>>["upcoming"][number];

function BookingCard({
  booking,
  canCancel,
  muted,
}: {
  booking: BookingWithService;
  canCancel?: boolean;
  muted?: boolean;
}) {
  return (
    <div
      className={`px-6 py-4 border-b border-line ${muted ? "opacity-60" : ""}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-ink">{booking.services.name}</p>
          <p className="text-sm text-ink-muted mt-1">
            {formatBookingDate(booking.date)} u {booking.startTime}
          </p>
          <p className="text-[0.65rem] uppercase tracking-[0.15em] text-ink-dim mt-1 font-semibold">
            {booking.services.durationMinutes} min ·{" "}
            {formatPrice(booking.services.price.toString())} RSD
          </p>
        </div>
        <div className="shrink-0">
          <StatusBadge status={booking.status} />
        </div>
      </div>

      {canCancel && (
        <div className="mt-3">
          <CancelBookingButton
            bookingId={booking.id}
            bookingDate={booking.date.toISOString()}
            startTime={booking.startTime}
          />
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, { label: string; cls: string }> = {
    PENDING: {
      label: "Na čekanju",
      cls: "bg-amber-100 text-amber-900 border-amber-200",
    },
    CONFIRMED: {
      label: "Potvrđena",
      cls: "bg-emerald-100 text-emerald-900 border-emerald-200",
    },
    COMPLETED: {
      label: "Završena",
      cls: "bg-surface text-ink-muted border-line",
    },
    CANCELLED: {
      label: "Otkazana",
      cls: "bg-surface text-ink-dim border-line",
    },
  };
  const s = styles[status] ?? styles.PENDING;
  return (
    <span
      className={`inline-block text-[0.55rem] uppercase tracking-[0.2em] font-semibold px-2 py-1 rounded-full border ${s.cls}`}
    >
      {s.label}
    </span>
  );
}