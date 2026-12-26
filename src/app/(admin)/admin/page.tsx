import Link from "next/link";
import { Calendar, TrendingUp, Wallet, Bell, Clock, ArrowRight, Star } from "lucide-react";
import { auth } from "@/../auth";
import { 
  getDashboardStats, 
  getNextBookingsToday, 
  getTopServicesThisMonth 
} from "@/data/admin/dashboard";
import { formatPrice } from "@/lib/admin/bookings-utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await auth();
  const adminName = session?.user?.firstName ?? "Admin";
  
  // Paralelni fetching
  const [stats, nextBookings, topServices] = await Promise.all([
    getDashboardStats(),
    getNextBookingsToday(),
    getTopServicesThisMonth(),
  ]);
  
  const hasPending = stats.pending.reviews > 0 || stats.pending.bookings > 0;
  
  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-neutral-900">
          Dobrodošao, {adminName}
        </h1>
        <p className="text-sm text-neutral-500 mt-1">
          Pregled današnjeg poslovanja
        </p>
      </div>
      
      {/* 4 kartice */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        
        {/* Danas */}
        <StatCard 
          icon={Calendar} 
          label="Danas" 
          value={String(stats.today.count)}
          sub={
            stats.today.count === 0 
              ? "nema novih rezervacija"
              : stats.today.first && stats.today.last
                ? `${stats.today.first} – ${stats.today.last}`
                : `${stats.today.count} ${stats.today.count === 1 ? "rezervacija" : "rezervacija"}`
          }
        />
        
        {/* Ova sedmica */}
        <StatCard 
          icon={TrendingUp} 
          label="Ova nedelja" 
          value={`${stats.week.occupancy}%`}
          sub={`${stats.week.count} ${stats.week.count === 1 ? "rezervacija" : "rezervacija"}`}
        />
        
        {/* Ovaj mesec */}
        <StatCard 
          icon={Wallet} 
          label="Ovaj mesec" 
          value={formatPrice(stats.month.revenue)}
          sub={`${stats.month.count} ${stats.month.count === 1 ? "rezervacija" : "rezervacija"}`}
        />
        
        {/* Pažnja */}
        <StatCard 
          icon={Bell} 
          label="Pažnja" 
          value={String(stats.pending.reviews + stats.pending.bookings)}
          sub={
            !hasPending 
              ? "sve je u redu" 
              : [
                  stats.pending.reviews > 0 && `${stats.pending.reviews} recenzija`,
                  stats.pending.bookings > 0 && `${stats.pending.bookings} rezervacija`,
                ].filter(Boolean).join(", ")
          }
          highlight={hasPending}
        />
      </div>
      
      {/* 2 panela */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        
        {/* Sledeće rezervacije danas */}
        <Panel 
          title="Sledeće rezervacije danas"
          link={nextBookings.length > 0 ? "/admin/rezervacije" : undefined}
        >
          {nextBookings.length === 0 ? (
            <p className="text-sm text-neutral-400 italic py-4">
              Nema zakazanih termina za danas.
            </p>
          ) : (
            <div className="space-y-2">
              {nextBookings.map(b => (
                <div 
                  key={b.id} 
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-neutral-50"
                >
                  <div className="flex-shrink-0 w-14 text-center">
                    <div className="text-base font-semibold text-neutral-900">
                      {b.startTime}
                    </div>
                    <div className="text-[10px] text-neutral-400">
                      {b.services.durationMinutes} min
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-neutral-900 truncate">
                      {b.firstName} {b.lastName}
                    </div>
                    <div className="text-xs text-neutral-500 truncate">
                      {b.services.name}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>
        
        {/* Najtraženije usluge */}
        <Panel 
          title="Najtraženije usluge ovog meseca"
          link={topServices.length > 0 ? "/admin/usluge" : undefined}
        >
          {topServices.length === 0 ? (
            <p className="text-sm text-neutral-400 italic py-4">
              Nema podataka za ovaj mesec.
            </p>
          ) : (
            <div className="space-y-3">
              {topServices.map((s, idx) => (
                <div key={s.id} className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-7 h-7 rounded-full bg-neutral-100 text-xs font-semibold text-neutral-700 flex-shrink-0">
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="text-sm font-medium text-neutral-900 truncate">
                        {s.name}
                      </div>
                      <div className="text-xs text-neutral-500 flex-shrink-0">
                        {s.count} × · {s.percentage}%
                      </div>
                    </div>
                    <div className="h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-neutral-900 rounded-full transition-all"
                        style={{ width: `${s.percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>
        
      </div>
    </div>
  );
}

// ─────────────── Helper komponente ───────────────

function StatCard({ 
  icon: Icon, 
  label, 
  value, 
  sub, 
  highlight = false 
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub: string;
  highlight?: boolean;
}) {
  return (
    <div className={`
      bg-white rounded-xl p-5 border 
      ${highlight ? "border-neutral-900" : "border-neutral-200"}
    `}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium tracking-wider uppercase text-neutral-500">
          {label}
        </span>
        <Icon 
          size={18} 
          strokeWidth={1.75} 
          className={highlight ? "text-neutral-900" : "text-neutral-400"} 
        />
      </div>
      <div className="text-2xl font-semibold text-neutral-900">{value}</div>
      <div className="text-xs text-neutral-500 mt-1">{sub}</div>
    </div>
  );
}

function Panel({ 
  title, 
  link, 
  children 
}: { 
  title: string; 
  link?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl p-5 border border-neutral-200">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-neutral-900">{title}</h2>
        {link && (
          <Link 
            href={link}
            className="flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900 transition-colors"
          >
            Vidi sve
            <ArrowRight size={12} />
          </Link>
        )}
      </div>
      {children}
    </div>
  );
}