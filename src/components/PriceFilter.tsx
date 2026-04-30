"use client";

import { useState, useMemo } from "react";
import { formatPrice } from "@/lib/format";

type Service = {
  id: string;
  name: string;
  category: string;
  description: string;
  durationMinutes: number;
  price: unknown;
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
      <div className="px-6 overflow-x-auto scrollbar-hide mb-6">
        <div className="flex gap-2 pb-2">
          {categories.map((cat) => {
            const active = cat === activeCategory;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 whitespace-nowrap text-[0.65rem] uppercase tracking-[0.15em] font-semibold transition-colors rounded-full border ${
                  active
                    ? "bg-ink text-canvas border-ink"
                    : "bg-surface text-ink-muted border-line hover:border-line-bright"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Services list */}
      <div className="border-t border-line">
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-ink-muted">
            U ovoj kategoriji trenutno nema dostupnih usluga.
          </div>
        ) : (
          filtered.map((service, idx) => {
            const isBestseller = service.id === bestsellerId;
            return (
              <div
                key={service.id}
                className="flex items-start justify-between gap-4 px-6 py-5 border-b border-line"
              >
                <div className="flex gap-4 flex-1 min-w-0">
                  <span className="text-[0.7rem] font-bold text-ink-dim tabular-nums mt-1">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-ink">
                        {service.name}
                      </h3>
                      {isBestseller && (
                        <span className="text-[0.55rem] uppercase tracking-[0.15em] font-bold bg-ferrari text-white px-2 py-0.5 rounded-full">
                          Najprodavanije
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">
                      {service.description}
                    </p>
                    <p className="text-[0.6rem] uppercase tracking-[0.2em] text-ink-dim mt-2 font-semibold">
                      {service.durationMinutes} min
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0 flex items-baseline gap-1.5">
                  <p className="font-bold text-ink tabular-nums">
                    {formatPrice(service.price as { toString(): string })}
                  </p>
                  <p className="text-[0.6rem] uppercase tracking-[0.15em] text-ink-dim font-semibold">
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