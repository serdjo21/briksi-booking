"use client";

import { useState, useMemo } from "react";
import { formatPrice } from "@/lib/format";

type Service = {
  id: string;
  name: string;
  category: string;
  description: string;
  durationMinutes: number;
  price: unknown; // Prisma Decimal
};

export function PriceFilter({
  services,
  bestsellerId,
}: {
  services: Service[];
  bestsellerId: string | null;
}) {
  const [activeCategory, setActiveCategory] = useState<string>("Sve");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(services.map((s) => s.category)));
    return ["Sve", ...unique];
  }, [services]);

  const filtered = useMemo(() => {
    if (activeCategory === "Sve") return services;
    return services.filter((s) => s.category === activeCategory);
  }, [services, activeCategory]);

  return (
    <div>
      {/* Filter pills */}
      <div className="px-6 overflow-x-auto scrollbar-hide">
        <div className="flex gap-2 pb-2">
          {categories.map((cat) => {
            const active = cat === activeCategory;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 whitespace-nowrap text-xs uppercase tracking-wider font-semibold transition-colors border ${
                  active
                    ? "bg-black text-white border-black"
                    : "bg-white text-neutral-600 border-neutral-200"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Services list */}
      <div className="mt-6 border-t border-neutral-200">
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-neutral-500">
            Nema usluga u ovoj kategoriji.
          </div>
        ) : (
          filtered.map((service, idx) => {
            const isBestseller = service.id === bestsellerId;
            return (
              <div
                key={service.id}
                className="flex items-start justify-between gap-4 px-6 py-5 border-b border-neutral-200"
              >
                <div className="flex gap-4 flex-1 min-w-0">
                  <span className="text-[0.7rem] font-bold text-neutral-400 tabular-nums mt-1">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-black">
                        {service.name}
                      </h3>
                      {isBestseller && (
                        <span className="text-[0.55rem] uppercase tracking-wider font-bold bg-ferrari text-white px-1.5 py-0.5">
                          Bestseller
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                      {service.description}
                    </p>
                    <p className="text-[0.65rem] uppercase tracking-wider text-neutral-400 mt-2 font-semibold">
                      {service.durationMinutes} min
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-black tabular-nums">
                    {formatPrice(service.price as { toString(): string })}
                  </p>
                  <p className="text-[0.6rem] uppercase tracking-wider text-neutral-400 font-semibold mt-0.5">
                    RSD
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}