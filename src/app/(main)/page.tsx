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
import { Calendar, Star, ChevronRight } from "lucide-react";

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
        <p className="text-[0.62rem] tracking-[0.25em] uppercase text-ferrari mb-2">
          Premium Barbershop · Zemun
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-black">
          Dobrodošao u Briksi.
        </h1>
        <p className="text-sm text-neutral-500 mt-3 leading-relaxed">
          Zakaži termin za nekoliko sekundi. Bez naloga, bez komplikacija.
        </p>

        <Link
          href="/zakazi"
          className="block w-full bg-ferrari hover:bg-ferrari-dark text-white text-center py-4 mt-8 font-semibold uppercase tracking-wider text-sm transition-colors"
        >
          Zakaži termin
        </Link>

        <Link
          href="/login"
          className="block text-center mt-4 text-xs uppercase tracking-wider text-neutral-500"
        >
          Već imaš nalog? Prijavi se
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
        <p className="text-[0.62rem] tracking-[0.25em] uppercase text-ferrari mb-2">
          Premium Barbershop · Zemun
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-black">
          Dobrodošao, {firstName}.
        </h1>
      </div>

      {/* Sledeći termin */}
      <div className="px-6 mt-8">
        <NextBookingCard booking={nextBooking} />
      </div>

      {/* Stats */}
      <div className="px-6 mt-6 grid grid-cols-2 gap-3">
        <StatCard
          icon={<Calendar className="w-4 h-4" />}
          value={stats.visits.toString()}
          label={stats.visits === 1 ? "Poseta" : "Poseta"}
        />
        <StatCard
          icon={<Star className="w-4 h-4" />}
          value={stats.avgRating ? stats.avgRating.toFixed(1) : "—"}
          label="Tvoja ocena"
        />
      </div>

      {/* Popularne usluge */}
      <div className="mt-10">
        <div className="px-6 flex items-end justify-between mb-4">
          <p className="text-[0.62rem] tracking-[0.25em] uppercase text-ferrari">
            Popularno
          </p>
          <Link
            href="/cene"
            className="text-[0.62rem] tracking-[0.2em] uppercase text-neutral-500 font-semibold"
          >
            Vidi sve
          </Link>
        </div>

        <div className="border-t border-neutral-200">
          {popular.map((service) => (
            <Link
              key={service.id}
              href="/zakazi"
              className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 hover:bg-neutral-50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-black truncate">
                  {service.name}
                </p>
                <p className="text-xs text-neutral-500 mt-0.5">
                  {service.durationMinutes} min
                </p>
              </div>
              <div className="flex items-center gap-3 ml-4">
                <span className="font-bold text-black tabular-nums">
                  {formatPrice(service.price)}
                </span>
                <ChevronRight className="w-4 h-4 text-neutral-400" />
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
        className="block bg-black text-white p-6 hover:bg-neutral-900 transition-colors"
      >
        <p className="text-[0.62rem] tracking-[0.25em] uppercase text-ferrari mb-3">
          Sledeći termin
        </p>
        <p className="text-lg font-semibold mb-1">Nemaš zakazan termin.</p>
        <p className="text-sm text-neutral-400 mb-4">
          Rezerviši svoj sledeći dolazak za par sekundi.
        </p>
        <div className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-ferrari">
          Zakaži sad <ChevronRight className="w-4 h-4" />
        </div>
      </Link>
    );
  }

  return (
    <Link
      href="/profil"
      className="block bg-black text-white p-6 hover:bg-neutral-900 transition-colors"
    >
      <p className="text-[0.62rem] tracking-[0.25em] uppercase text-ferrari mb-3">
        Sledeći termin
      </p>
      <p className="text-xl font-bold mb-1">
        {formatBookingDate(booking.date)} · {booking.startTime}
      </p>
      <p className="text-sm text-neutral-300">
        {booking.services.name} · {booking.services.durationMinutes} min
      </p>
      {booking.status === "PENDING" && (
        <div className="inline-block mt-4 px-2 py-1 bg-ferrari text-white text-[0.6rem] uppercase tracking-wider font-bold">
          Čeka potvrdu
        </div>
      )}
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
    <div className="border border-neutral-200 p-4">
      <div className="flex items-center gap-2 text-neutral-500 mb-2">
        {icon}
        <span className="text-[0.6rem] tracking-[0.2em] uppercase font-semibold">
          {label}
        </span>
      </div>
      <p className="text-2xl font-bold text-black tabular-nums">{value}</p>
    </div>
  );
}