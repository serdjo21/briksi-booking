import { getAllServices, getBestsellerServiceId } from "@/data/db";
import { PriceFilter } from "@/components/PriceFilter";

export const dynamic = "force-dynamic";

export default async function CenePage() {
  const [services, bestsellerId] = await Promise.all([
    getAllServices(),
    getBestsellerServiceId(),
  ]);

  // Serijalizujemo Decimal u string (Decimal ne može kroz Client Component boundary)
  const serialized = services.map((s) => ({
    ...s,
    price: s.price.toString(),
  }));

  return (
    <div className="pb-8">
      <div className="px-6 pt-12 mb-6">
        <p className="text-[0.62rem] tracking-[0.25em] uppercase text-ferrari mb-2">
          Cenovnik
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-black">
          Cene usluga
        </h1>
        <p className="text-sm text-neutral-500 mt-2">
          Sve cene izražene u dinarima.
        </p>
      </div>

      <PriceFilter services={serialized} bestsellerId={bestsellerId} />
    </div>
  );
}