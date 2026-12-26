import { getAllServices, getBestsellerServiceId } from "@/data/db";
import { PriceFilter } from "@/components/PriceFilter";

export const dynamic = "force-dynamic";

export default async function CenePage() {
  const [services, bestsellerId] = await Promise.all([
    getAllServices(),
    getBestsellerServiceId(),
  ]);

  const serialized = services.map((s) => ({
    ...s,
    price: s.price.toString(),
  }));

  return (
    <div className="pb-8">
      <div className="px-6 pt-12 mb-8">
        <h1 className="font-display text-5xl font-normal tracking-tight text-ink leading-none">
          Cenovnik
        </h1>
        <p className="text-sm text-ink-muted mt-3">
          Sve cene su izražene u dinarima.
        </p>
      </div>

      <PriceFilter services={serialized} bestsellerId={bestsellerId} />
    </div>
  );
}