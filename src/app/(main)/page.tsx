import Link from "next/link";
import { auth } from "@/../auth";
import {
  getActiveHomeSlides,
  getNextBookingForUser,
  getUserStats,
  getPopularServices,
} from "@/data/db";
import { HomeSlider } from "@/components/HomeSlider";
import { formatBookingDate, formatPrice } from "@/lib/format";
import { Calendar, Star, ChevronRight, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

type Slide = Awaited<ReturnType<typeof getActiveHomeSlides>>[number];

export default async function HomePage() {
  const session = await auth();

  if (!session?.user) {
    const slides = await getActiveHomeSlides();
    return <GuestHome slides={slides} />;
  }

  const [nextBooking, stats, popular] = await Promise.all([
    getNextBookingForUser(session.user.id),
    getUserStats(session.user.id),
    getPopularServices(5),
  ]);

  return (
    <UserHome
      firstName={session.user.firstName}
      nextBooking={nextBooking}
      stats={stats}
      popular={popular}
    />
  );
}

function GuestHome({ slides }: { slides: Slide[] }) {
  return (
    <div>
      <HomeSlider slides={slides} />

      <div className="px-6 pt-8 pb-8">
        <h1 className="text-4xl font-bold tracking-tight text-ink leading-[1.05]">
          Dobrodošli u Briksi.
        </h1>
        <p className="text-sm text-ink-muted mt-4 leading-relaxed">
          Rezervišite termin u nekoliko sekundi.
        </p>

        <Link
          href="/zakazi"
          className="flex items-center justify-center gap-2 w-full bg-ferrari hover:bg-ferrari-dark text-white py-4 mt-8 font-semibold uppercase tracking-[0.15em] text-xs transition-colors rounded-full"
        >
          Zakažite termin <ArrowRight className="w-4 h-4" />
        </Link>

        <Link
          href="/login"
          className="block text-center mt-5 text-[0.7rem] uppercase tracking-[0.2em] text-ink-dim font-semibold"
        >
          Već imate nalog? <span className="text-ink-muted">Prijavite se</span>
        </Link>
      </div>
    </div>
  );
}

type NextBooking = Awaited<ReturnType<typeof getNextBookingForUser>>;
type Stats = Awaited<ReturnType<typeof getUserStats>>;
type Popular = Awaited<ReturnType<typeof getPopularServices>>;

function UserHome({
  firstName,
  nextBooking,
  stats,
  popular,
}: {
  firstName: string;
  nextBooking: NextBooking;
  stats: Stats;
  popular: Popular;
}) {
  return (
    <div className="pb-8">
      {/* Header */}
      <div className="px-6 pt-12">
        <h1 className="text-4xl font-bold tracking-tight text-ink leading-[1.05]">
          Dobrodošli, {firstName}.
        </h1>
      </div>

      {/* Naredna rezervacija */}
      <div className="px-6 mt-8">
        <NextBookingCard booking={nextBooking} />
      </div>

      {/* Stats */}
      <div className="px-6 mt-4 grid grid-cols-2 gap-3">
        <StatCard
          icon={<Calendar className="w-3.5 h-3.5" strokeWidth={1.8} />}
          value={stats.visits.toString()}
          label="Poseta"
        />
        <StatCard
          icon={<Star className="w-3.5 h-3.5" strokeWidth={1.8} />}
          value={stats.avgRating ? stats.avgRating.toFixed(1) : "—"}
          label="Vaša ocena"
        />
      </div>

      {/* Popularne usluge */}
      <div className="mt-10">
        <div className="px-6 flex items-end justify-between mb-4">
          <h2 className="text-xl font-bold tracking-tight text-ink">
            Popularno
          </h2>
          <Link
            href="/cene"
            className="text-[0.62rem] tracking-[0.2em] uppercase text-ink-dim font-semibold flex items-center gap-1"
          >
            Sve usluge <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="border-t border-line">
          {popular.map((service) => (
            <Link
              key={service.id}
              href="/zakazi"
              className="flex items-center justify-between px-6 py-4 border-b border-line hover:bg-surface transition-colors"
            >
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-ink truncate">
                  {service.name}
                </p>
                <p className="text-[0.65rem] uppercase tracking-[0.15em] text-ink-dim mt-1 font-semibold">
                  {service.durationMinutes} min
                </p>
              </div>
              <div className="flex items-center gap-3 ml-4">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-bold text-ink tabular-nums">
                    {formatPrice(service.price)}
                  </span>
                  <span className="text-[0.6rem] uppercase tracking-[0.15em] text-ink-dim font-semibold">
                    RSD
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-ink-dim" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function NextBookingCard({ booking }: { booking: NextBooking }) {
  if (!booking) {
    return (
      <Link
        href="/zakazi"
        className="block bg-surface border border-line rounded-2xl p-6 hover:border-line-bright transition-colors relative overflow-hidden"
      >
        <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full border border-line-bright/40" />
        <div className="absolute -top-2 -right-2 w-24 h-24 rounded-full border border-ferrari/20" />

        <div className="relative">
          <p className="text-[0.6rem] tracking-[0.25em] uppercase text-ink-dim mb-3">
            Naredna rezervacija
          </p>
          <p className="text-xl font-bold tracking-tight text-ink mb-1 max-w-[220px] leading-tight">
            Nemate zakazan termin.
          </p>
          <p className="text-xs text-ink-muted leading-relaxed">
            Rezervišite svoju narednu posetu.
          </p>

          <div className="flex items-center justify-between mt-6 pt-4 border-t border-line">
            <span className="text-[0.62rem] uppercase tracking-[0.2em] text-ink font-semibold">
              Zakažite sada
            </span>
            <div className="w-8 h-8 rounded-full bg-ferrari flex items-center justify-center">
              <ArrowRight className="w-4 h-4 text-white" strokeWidth={2} />
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href="/termini"
      className="block bg-surface border border-line rounded-2xl p-6 hover:border-line-bright transition-colors relative overflow-hidden"
    >
      <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full border border-line-bright/40" />
      <div className="absolute -top-2 -right-2 w-24 h-24 rounded-full border border-ferrari/20" />

      <div className="relative">
        <p className="text-[0.6rem] tracking-[0.25em] uppercase text-ink-dim mb-3">
          Naredna rezervacija
        </p>
        <p className="text-xl font-bold tracking-tight text-ink mb-1 leading-tight">
          {formatBookingDate(booking.date)} u {booking.startTime}
        </p>
        <p className="text-xs text-ink-muted mt-2">
          {booking.services.name} · {booking.services.durationMinutes} min
        </p>

        {booking.status === "PENDING" && (
          <div className="inline-block mt-3 px-2 py-1 bg-ferrari text-white text-[0.55rem] uppercase tracking-[0.15em] font-bold rounded-full">
            Čeka potvrdu
          </div>
        )}

        <div className="flex items-center justify-between mt-6 pt-4 border-t border-line">
          <span className="text-[0.62rem] uppercase tracking-[0.2em] text-ink font-semibold">
            Detalji rezervacije
          </span>
          <div className="w-8 h-8 rounded-full bg-ferrari flex items-center justify-center">
            <ArrowRight className="w-4 h-4 text-white" strokeWidth={2} />
          </div>
        </div>
      </div>
    </Link>
  );
}

function StatCard({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div className="bg-surface border border-line rounded-xl p-4">
      <div className="flex items-center gap-1.5 text-ink-dim mb-2">
        {icon}
        <span className="text-[0.55rem] tracking-[0.2em] uppercase font-semibold">
          {label}
        </span>
      </div>
      <p className="text-3xl font-bold text-ink tabular-nums leading-none">
        {value}
      </p>
    </div>
  );
}