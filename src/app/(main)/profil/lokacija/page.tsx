import Link from "next/link";
import { ChevronLeft, MapPin, Phone, Mail, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const DAYS_SR = ["Nedelja", "Ponedeljak", "Utorak", "Sreda", "Četvrtak", "Petak", "Subota"];

export default async function LokacijaPage() {
  const hours = await prisma.working_hours.findMany({
    orderBy: { dayOfWeek: "asc" },
  });

  return (
    <div className="pb-8">
      <div className="px-6 pt-12 mb-8">
        <Link href="/profil" className="inline-flex items-center gap-1 text-[0.62rem] uppercase tracking-[0.2em] text-ink-dim font-semibold mb-3 hover:text-ink transition-colors">
          <ChevronLeft className="w-4 h-4" /> Profil
        </Link>
        <h1 className="font-display text-5xl font-normal tracking-tight text-ink leading-none">Lokacija i kontakt</h1>
      </div>

      <div className="mb-8">
        <p className="px-6 text-[0.6rem] tracking-[0.25em] uppercase text-ink-dim font-semibold mb-3">Adresa</p>
        <a href="https://www.google.com/maps/dir/?api=1&destination=Backa+25,+Zemun,+Beograd" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-6 py-4 border-b border-line hover:bg-surface transition-colors">
          <MapPin className="w-5 h-5 text-ink-muted shrink-0" />
          <div>
            <p className="text-ink font-medium text-sm">Bačka 25, Zemun</p>
            <p className="text-xs text-ink-muted">11080 Beograd</p>
          </div>
        </a>
      </div>

      <div className="mb-8">
        <p className="px-6 text-[0.6rem] tracking-[0.25em] uppercase text-ink-dim font-semibold mb-3">Kontakt</p>
        <a href="tel:+381648036363" className="flex items-center gap-3 px-6 py-4 border-b border-line hover:bg-surface transition-colors">
          <Phone className="w-5 h-5 text-ink-muted shrink-0" />
          <p className="text-ink font-medium text-sm">+381 64 8036363</p>
        </a>
        <a href="mailto:office@briksi.rs" className="flex items-center gap-3 px-6 py-4 border-b border-line hover:bg-surface transition-colors">
          <Mail className="w-5 h-5 text-ink-muted shrink-0" />
          <p className="text-ink font-medium text-sm">office@briksi.rs</p>
        </a>

      </div>

      <div className="mb-8">
        <p className="px-6 text-[0.6rem] tracking-[0.25em] uppercase text-ink-dim font-semibold mb-3">Radno vreme</p>
        <div className="border-t border-line">
          {hours.map((day) => (
            <div key={day.id} className="flex items-center justify-between px-6 py-3 border-b border-line">
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-ink-muted" />
                <span className="text-ink font-medium text-sm">{DAYS_SR[day.dayOfWeek]}</span>
              </div>
              <span className="text-sm tabular-nums text-ink-muted">
                {day.isClosed ? "Zatvoreno" : `${day.openTime} – ${day.closeTime}`}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}