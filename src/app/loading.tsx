export default function HomeLoading() {
  return (
    <div className="pb-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="px-6 pt-12">
        <div className="h-10 w-56 rounded-lg shimmer" />
      </div>

      {/* Sledeći termin kartica */}
      <div className="px-6 mt-8">
        <div className="bg-surface border border-line rounded-2xl p-6 relative overflow-hidden">
          {/* Dekorativni krugovi - statični, ne shimmer */}
          <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full border border-line-bright/40" />
          <div className="absolute -top-2 -right-2 w-24 h-24 rounded-full border border-ferrari/20" />

          <div className="relative space-y-3">
            <div className="h-2.5 w-28 rounded shimmer" />
            <div className="h-6 w-48 rounded shimmer mt-3" />
            <div className="h-3 w-36 rounded shimmer mt-2" />

            <div className="flex items-center justify-between mt-6 pt-4 border-t border-line">
              <div className="h-3 w-20 rounded shimmer" />
              <div className="w-8 h-8 rounded-full shimmer" />
            </div>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="px-6 mt-4 grid grid-cols-2 gap-3">
        <SkeletonStatCard />
        <SkeletonStatCard />
      </div>

      {/* Popularne usluge */}
      <div className="mt-10">
        <div className="px-6 flex items-end justify-between mb-4">
          <div className="h-6 w-28 rounded shimmer" />
          <div className="h-3 w-20 rounded shimmer" />
        </div>

        <div className="border-t border-line">
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonPopularRow key={i} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

function SkeletonStatCard() {
  return (
    <div className="bg-surface border border-line rounded-xl p-4 space-y-2">
      <div className="flex items-center gap-1.5">
        <div className="w-3.5 h-3.5 rounded shimmer" />
        <div className="h-2 w-16 rounded shimmer" />
      </div>
      <div className="h-8 w-12 rounded shimmer mt-2" />
    </div>
  );
}

function SkeletonPopularRow({ index }: { index: number }) {
  const titleWidths = ["w-32", "w-40", "w-36", "w-44", "w-28"];
  const priceWidths = ["w-12", "w-14", "w-10", "w-16", "w-12"];

  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-line">
      <div className="flex-1 min-w-0 space-y-2">
        <div className={`h-4 ${titleWidths[index % titleWidths.length]} rounded shimmer`} />
        <div className="h-2.5 w-12 rounded shimmer" />
      </div>
      <div className="flex items-center gap-3 ml-4">
        <div className={`h-4 ${priceWidths[index % priceWidths.length]} rounded shimmer`} />
        <div className="w-4 h-4 rounded shimmer" />
      </div>
    </div>
  );
}