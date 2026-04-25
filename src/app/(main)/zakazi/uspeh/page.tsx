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
      <div className="w-16 h-16 bg-ferrari mx-auto flex items-center justify-center mb-6">
        <Check className="w-8 h-8 text-white" strokeWidth={3} />
      </div>

      <p className="text-[0.62rem] tracking-[0.25em] uppercase text-ferrari mb-2">
        Uspešno
      </p>
      <h1 className="text-3xl font-bold tracking-tight text-black">
        Rezervacija primljena
      </h1>
      <p className="text-sm text-neutral-500 mt-3 leading-relaxed max-w-xs mx-auto">
        Tvoja rezervacija je u sistemu. Ivan će je pregledati i potvrditi —
        dobićeš email obaveštenje.
      </p>

      <div className="bg-black text-white p-5 mt-8 text-left">
        <p className="text-[0.6rem] uppercase tracking-wider text-ferrari font-bold mb-2">
          Detalji
        </p>
        <p className="text-lg font-bold">
          {formatBookingDate(booking.date)} · {booking.startTime}
        </p>
        <p className="text-sm text-neutral-300 mt-1">
          {booking.services.name} · {booking.services.durationMinutes} min ·{" "}
          {formatPrice(booking.services.price.toString())} RSD
        </p>
      </div>

      <Link
        href="/"
        className="block w-full bg-black text-white py-3 mt-8 font-semibold uppercase tracking-wider text-sm"
      >
        Nazad na početnu
      </Link>
    </div>
  );
}