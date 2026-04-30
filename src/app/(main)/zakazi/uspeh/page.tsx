import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatBookingDate, formatPrice } from "@/lib/format";
import { Check } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function UspehPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const params = await searchParams;
  if (!params.id) redirect("/");

  const booking = await prisma.bookings.findUnique({
    where: { id: params.id },
    include: { services: true },
  });

  if (!booking) redirect("/");

  return (
    <div className="px-6 pt-16 pb-8 text-center">
      {/* Check icon u krugu */}
      <div className="w-20 h-20 bg-ferrari rounded-full mx-auto flex items-center justify-center mb-8 shadow-[0_8px_24px_-6px_rgba(204,0,0,0.5)]">
        <Check className="w-10 h-10 text-white" strokeWidth={2.5} />
      </div>

      <h1 className="text-4xl font-bold tracking-tight text-ink leading-[1.05]">
        Rezervacija je primljena
      </h1>
      <p className="text-sm text-ink-muted mt-4 leading-relaxed max-w-xs mx-auto">
        Vaša rezervacija je uspešno evidentirana. Potvrda će biti poslata na
        Vašu email adresu nakon odobrenja.
      </p>

      {/* Detalji kartica */}
      <div className="bg-surface border border-line rounded-2xl p-5 mt-8 text-left relative overflow-hidden">
        <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full border border-line-bright/40" />
        <div className="absolute -top-2 -right-2 w-24 h-24 rounded-full border border-ferrari/20" />

        <div className="relative">
          <p className="text-[0.6rem] uppercase tracking-[0.25em] text-ink-dim mb-3">
            Detalji rezervacije
          </p>
          <p className="text-xl font-bold text-ink leading-tight">
            {formatBookingDate(booking.date)} u {booking.startTime}
          </p>
          <p className="text-sm text-ink-muted mt-2">
            {booking.services.name} · {booking.services.durationMinutes} min ·{" "}
            <span className="text-ink font-semibold">
              {formatPrice(booking.services.price.toString())} RSD
            </span>
          </p>
        </div>
      </div>

      <Link
        href="/"
        className="block w-full bg-ferrari hover:bg-ferrari-dark text-white text-center py-4 mt-8 font-semibold uppercase tracking-[0.15em] text-xs transition-colors rounded-full"
      >
        Povratak na početnu
      </Link>
    </div>
  );
}