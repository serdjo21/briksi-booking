import Link from "next/link";
import { auth } from "@/../auth";
import {
  getActiveHomeSlides,
  getNextBookingForUser,
  getUserStats,
  getPopularServices,
  getTodayWorkingHours,
} from "@/data/db";
import { HomeSlider } from "@/components/HomeSlider";
import { formatBookingDate, formatPrice } from "@/lib/format";
import {
  Calendar,
  Star,
  ChevronRight,
  ArrowRight,
  Scissors,
  MapPin,
  Clock,
} from "lucide-react";

export const dynamic = "force-dynamic";

type Slide = Awaited<ReturnType<typeof getActiveHomeSlides>>[number];
type Popular = Awaited<ReturnType<typeof getPopularServices>>;
type WorkingHours = Awaited<ReturnType<typeof getTodayWorkingHours>>;
type NextBooking = Awaited<ReturnType<typeof getNextBookingForUser>>;
type Stats = Awaited<ReturnType<typeof getUserStats>>;

export default async function HomePage() {
  const session = await auth();

  if (!session?.user) {
    const [slides, popular, todayHours] = await Promise.all([
      getActiveHomeSlides(),
      getPopularServices(3),
      getTodayWorkingHours(),
    ]);
    return (
      <GuestHome slides={slides} popular={popular} todayHours={todayHours} />
    );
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

function GuestHome({
  slides,
  popular,
  todayHours,
}: {
  slides: Slide[];
  popular: Popular;
  todayHours: WorkingHours;
}) {
  let todayLabel = "Vidi radno vreme";
  if (todayHours) {
    if (todayHours.isClosed) {
      todayLabel = "Danas zatvoreno";
    } else {
      todayLabel = `Danas ${todayHours.openTime} — ${todayHours.closeTime}`;
    }
  }

  const mapsUrl =
    "https://www.google.com/maps/search/?api=1&query=Backa+25+Zemun+Beograd";

  return (
    <div>
      <HomeSlider slides={slides} />

      <div className="px-6 -mt-2">
        <Link
          href="/zakazi"
          className="flex items-center justify-between bg-ferrari hover:bg-ferrari-dark text-white px-6 py-4 rounded-full transition-colors group"
        >
          <span className="font-semibold uppercase tracking-[0.15em] text-xs">
            Zakaži termin
          </span>
          <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center group-hover:bg-white/25 transition-colors">
            <ArrowRight className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
          </div>
        </Link>
      </div>

      <div className="mt-10">
        <div className="px-6 flex items-end justify-between mb-4">
          <h2 className="text-xl font-bold tracking-tight text-ink">
            Šta nudimo
          </h2>
          <Link
            href="/cene"
            className="text-[0.62rem] tracking-[0.2em] uppercase text-ink-dim font-semibold flex items-center gap-1"
          >
            Sve cene <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="px-6 space-y-2">
          {popular.map((service) => (
            <Link
              key={service.id}
              href="/zakazi"
              className="flex items-center gap-4 bg-surface border border-line rounded-2xl p-4 hover:border-line-bright transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-canvas border border-line flex items-center justify-center shrink-0">
                <Scissors
                  className="w-4 h-4 text-ink-muted"
                  strokeWidth={1.6}
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-ink truncate">
                  {service.name}
                </p>
                <p className="text-[0.6rem] uppercase tracking-[0.15em] text-ink-dim mt-0.5 font-semibold">
                  {service.durationMinutes} min
                </p>
              </div>
              <p className="font-bold text-ferrari tabular-nums shrink-0">
                {formatPrice(service.price)}{" "}
                <span className="text-[0.6rem] text-ink-dim font-semibold">
                  RSD
                </span>
              </p>
            </Link>
          ))}
        </div>
      </div>

      <div className="px-6 mt-10">
        <h2 className="text-xl font-bold tracking-tight text-ink mb-4">
          Gde smo
        </h2>
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block bg-surface border border-line rounded-2xl p-5 hover:border-line-bright transition-colors relative overflow-hidden"
        >
          <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full border border-line-bright/40" />
          <div className="absolute -top-2 -right-2 w-24 h-24 rounded-full border border-ferrari/20" />

          <div className="relative">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-canvas border border-line flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-ferrari" strokeWidth={1.8} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-ink">Backa 25</p>
                <p className="text-sm text-ink-muted mt-0.5">Zemun, Beograd</p>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-line">
              <Clock className="w-3.5 h-3.5 text-ink-dim" strokeWidth={1.8} />
              <p className="text-xs text-ink-muted">{todayLabel}</p>
            </div>

            <div className="flex items-center justify-between mt-4">
              <span className="text-[0.62rem] uppercase tracking-[0.2em] text-ink font-semibold">
                Otvori u mapi
              </span>
              <div className="w-7 h-7 rounded-full bg-ferrari flex items-center justify-center">
                <ArrowRight
                  className="w-3.5 h-3.5 text-white"
                  strokeWidth={2.5}
                />
              </div>
            </div>
          </div>
        </a>
      </div>

      <div className="px-6 mt-10 mb-4">
        <div className="bg-surface border border-line rounded-2xl p-5 text-center">
          <p className="text-sm text-ink">Već imaš nalog?</p>
          <p className="text-xs text-ink-muted mt-1">
            Prijavi se i prati svoje rezervacije.
          </p>
          <Link
            href="/login"
            className="inline-block mt-4 text-[0.62rem] uppercase tracking-[0.2em] text-ferrari font-semibold"
          >
            Prijavi se →
          </Link>
        </div>
      </div>
    </div>
  );
}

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
      <div className="px-6 pt-12">
        <h1 className="text-4xl font-bold tracking-tight text-ink leading-[1.05]">
          Zdravo, {firstName}.
        </h1>
      </div>

      <div className="px-6 mt-8">
        <NextBookingCard booking={nextBooking} />
      </div>

      <div className="px-6 mt-4 grid grid-cols-2 gap-3">
        <StatCard
          icon={<Calendar className="w-3.5 h-3.5" strokeWidth={1.8} />}
          value={stats.visits.toString()}
          label="Poseta"
        />
        <StatCard
          icon={<Star className="w-3.5 h-3.5" strokeWidth={1.8} />}
          value={stats.avgRating ? stats.avgRating.toFixed(1) : "—"}
          label="Tvoja ocena"
        />
      </div>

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
                <span className="font-bold text-ferrari tabular-nums">
                  {formatPrice(service.price)}
                </span>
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
            Sledeći termin
          </p>
          <p className="text-xl font-bold tracking-tight text-ink mb-1 max-w-[220px] leading-tight">
            Nemaš zakazan termin.
          </p>
          <p className="text-xs text-ink-muted leading-relaxed">
            Rezerviši svoj sledeći dolazak.
          </p>

          <div className="flex items-center justify-between mt-6 pt-4 border-t border-line">
            <span className="text-[0.62rem] uppercase tracking-[0.2em] text-ink font-semibold">
              Zakaži sad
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
          Sledeći termin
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
            Vidi detalje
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