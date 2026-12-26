import Link from "next/link";
import { auth } from "@/../auth";
import { getUserBookings } from "@/data/db";
import { BookingTabs } from "@/components/BookingTabs";
import { Calendar } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function TerminiPage() {
  const session = await auth();

  if (!session?.user) {
    return <GuestEmptyState />;
  }

  const { upcoming, past, cancelled } = await getUserBookings(session.user.id);

  // Serijalizujemo Decimal i Date
  const serialize = (list: typeof upcoming) =>
    list.map((b) => ({
      id: b.id,
      date: b.date.toISOString(),
      startTime: b.startTime,
      endTime: b.endTime,
      status: b.status,
      note: b.note,
      services: {
        name: b.services.name,
        durationMinutes: b.services.durationMinutes,
        price: b.services.price.toString(),
      },
    }));

  return (
    <div className="pb-8">
      {/* Header */}
      <div className="px-6 pt-12 mb-8">
        <h1 className="font-display text-5xl font-normal tracking-tight text-ink leading-none">
          Vaši termini
        </h1>
        <p className="text-sm text-ink-muted mt-3">
          Pregled svih predstojećih, prošlih i otkazanih termina.
        </p>
      </div>

      {/* Tabs + bookings */}
      <BookingTabs
        upcoming={serialize(upcoming)}
        past={serialize(past)}
        cancelled={serialize(cancelled)}
      />
    </div>
  );
}

function GuestEmptyState() {
  return (
    <div className="px-6 pt-12 pb-8">
      <h1 className="font-display text-5xl font-normal tracking-tight text-ink leading-none">
        Vaši termini
      </h1>

      <div className="mt-12 text-center">
        <div className="inline-flex w-14 h-14 bg-surface border border-line items-center justify-center mb-5">
          <Calendar className="w-6 h-6 text-ink-dim" strokeWidth={1.5} />
        </div>
        <p className="text-ink font-semibold text-base">
          Prijavite se za pregled rezervacija
        </p>
        <p className="text-sm text-ink-muted mt-2 max-w-xs mx-auto leading-relaxed">
          Sve Vaše predstojeće i prošle rezervacije na jednom mestu.
        </p>

        <Link
          href="/login"
          className="inline-block mt-8 bg-ink text-canvas border border-ink hover:bg-transparent hover:text-ink px-8 py-3 font-semibold uppercase tracking-[0.15em] text-xs transition-colors"
        >
          Prijavite se
        </Link>

        <Link
          href="/zakazi"
          className="block mt-5 text-[0.7rem] uppercase tracking-[0.2em] text-ink-dim font-semibold"
        >
          Ili rezervišite kao gost <span className="text-ink-muted">→</span>
        </Link>
      </div>
    </div>
  );
}