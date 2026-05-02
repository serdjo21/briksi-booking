import { auth } from "@/../auth";
import { Calendar, TrendingUp, Wallet, Bell } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await auth();
  const adminName = session?.user?.firstName ?? "Admin";
  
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
        <StatCard 
          icon={Calendar} 
          label="Danas" 
          value="0" 
          sub="rezervacija"
        />
        <StatCard 
          icon={TrendingUp} 
          label="Ova sedmica" 
          value="0%" 
          sub="popunjenost"
        />
        <StatCard 
          icon={Wallet} 
          label="Ovaj mesec" 
          value="0 RSD" 
          sub="prihod"
        />
        <StatCard 
          icon={Bell} 
          label="Pažnja" 
          value="0" 
          sub="recenzija za odobriti"
          highlight
        />
      </div>
      
      {/* 2 panela */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Panel title="Sledeće rezervacije danas">
          <p className="text-sm text-neutral-400 italic">
            Nema rezervacija — povezujemo bazu u sledećem koraku.
          </p>
        </Panel>
        
        <Panel title="Najtraženije usluge ovog meseca">
          <p className="text-sm text-neutral-400 italic">
            Nema podataka — povezujemo bazu u sledećem koraku.
          </p>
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
      ${highlight ? "border-[#CC0000]/30" : "border-neutral-200"}
    `}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium tracking-wider uppercase text-neutral-500">
          {label}
        </span>
        <Icon 
          size={18} 
          strokeWidth={1.75} 
          className={highlight ? "text-[#CC0000]" : "text-neutral-400"} 
        />
      </div>
      <div className="text-2xl font-semibold text-neutral-900">{value}</div>
      <div className="text-xs text-neutral-500 mt-1">{sub}</div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl p-5 border border-neutral-200">
      <h2 className="text-sm font-semibold text-neutral-900 mb-4">{title}</h2>
      {children}
    </div>
  );
}