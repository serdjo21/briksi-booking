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
      <div className="w-20 h-20 bg-ink mx-auto flex items-center justify-center mb-8">
        <Check className="w-10 h-10 text-canvas" strokeWidth={2.5} />
      </div>

      <h1 className="font-display text-5xl font-normal tracking-tight text-ink leading-none">
        Termin je potvrđen
      </h1>
      <p className="text-sm text-ink-muted mt-4 leading-relaxed max-w-xs mx-auto">
        Vidimo se u salonu. Potvrda stiže na Vašu email adresu.
      </p>

      {/* Detalji kartica */}
      <div className="bg-surface border border-line p-5 mt-8 text-left relative overflow-hidden">

        <div className="relative">
          <p className="text-[0.6rem] uppercase tracking-[0.25em] text-ink-dim mb-3">
            Detalji rezervacije
          </p>
          <p className="font-display text-3xl font-normal text-ink leading-tight">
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
        className="block w-full bg-ink text-canvas border border-ink hover:bg-transparent hover:text-ink text-center py-4 mt-8 font-semibold uppercase tracking-[0.15em] text-xs transition-colors"
      >
        Povratak na početnu
      </Link>
    </div>
  );
}