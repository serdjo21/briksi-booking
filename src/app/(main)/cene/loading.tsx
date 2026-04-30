export default function CeneLoading() {
  return (
    <div className="pb-8 animate-in fade-in duration-300">
      {/* Header skeleton */}
      <div className="px-6 pt-12 mb-8">
        <div className="h-10 w-40 rounded-lg shimmer" />
        <div className="h-3 w-56 rounded shimmer mt-4" />
      </div>

      {/* Filter pills skeleton */}
      <div className="px-6 mb-6">
        <div className="flex gap-2 pb-2 overflow-hidden">
          {[60, 80, 70, 90, 65].map((width, i) => (
            <div
              key={i}
              className="h-8 rounded-full shimmer shrink-0"
              style={{ width: `${width}px` }}
            />
          ))}
        </div>
      </div>

      {/* Services list skeleton */}
      <div className="border-t border-line">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonServiceRow key={i} index={i} />
        ))}
      </div>
    </div>
  );
}

function SkeletonServiceRow({ index }: { index: number }) {
  // Variranje širina da ne izgleda mehanički
  const titleWidths = ["w-32", "w-40", "w-36", "w-44", "w-28", "w-38"];
  const descWidths = ["w-full", "w-5/6", "w-11/12", "w-4/5"];
  const priceWidths = ["w-12", "w-14", "w-10", "w-16"];

  return (
    <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-line">
      <div className="flex gap-4 flex-1 min-w-0">
        {/* Numeracija */}
        <div className="h-3 w-5 rounded shimmer mt-1.5 shrink-0" />

        <div className="flex-1 min-w-0 space-y-2">
          {/* Naslov usluge */}
          <div className={`h-4 ${titleWidths[index % titleWidths.length]} rounded shimmer`} />

          {/* Opis - dva reda */}
          <div className="space-y-1.5 pt-1">
            <div className={`h-2.5 ${descWidths[index % descWidths.length]} rounded shimmer`} />
            <div className="h-2.5 w-3/4 rounded shimmer" />
          </div>

          {/* Trajanje */}
          <div className="h-2.5 w-12 rounded shimmer mt-2" />
        </div>
      </div>

      {/* Cena desno */}
      <div className="flex items-baseline gap-1.5 shrink-0">
        <div className={`h-4 ${priceWidths[index % priceWidths.length]} rounded shimmer`} />
        <div className="h-2.5 w-7 rounded shimmer" />
      </div>
    </div>
  );
}