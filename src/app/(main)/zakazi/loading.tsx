export default function ZakaziLoading() {
  return (
    <div className="pb-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="px-6 pt-12 mb-8">
        <div className="h-10 w-52 rounded-lg shimmer" />
      </div>

      {/* Step indicator */}
      <div className="px-6 mb-8">
        <div className="flex items-center gap-2">
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex items-center flex-1">
              <div className="w-8 h-8 rounded-full shimmer" />
              {n < 3 && <div className="flex-1 h-0.5 mx-2 bg-line" />}
            </div>
          ))}
        </div>
      </div>

      {/* Korak label */}
      <div className="px-6 mb-4">
        <div className="h-2.5 w-44 rounded shimmer" />
      </div>

      {/* Dve kategorije sa stavkama */}
      <SkeletonCategory rows={3} labelWidth="w-20" />
      <SkeletonCategory rows={2} labelWidth="w-24" />
      <SkeletonCategory rows={2} labelWidth="w-16" />
    </div>
  );
}

function SkeletonCategory({
  rows,
  labelWidth,
}: {
  rows: number;
  labelWidth: string;
}) {
  return (
    <div className="mb-6">
      <div className="px-6 mb-3">
        <div className={`h-2.5 ${labelWidth} rounded shimmer`} />
      </div>
      <div className="border-t border-line">
        {Array.from({ length: rows }).map((_, i) => (
          <SkeletonServiceRow key={i} index={i} />
        ))}
      </div>
    </div>
  );
}

function SkeletonServiceRow({ index }: { index: number }) {
  const titleWidths = ["w-32", "w-40", "w-36", "w-44", "w-28"];
  const priceWidths = ["w-12", "w-14", "w-10", "w-16"];

  return (
    <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-line">
      <div className="flex-1 min-w-0 space-y-2">
        <div className={`h-4 ${titleWidths[index % titleWidths.length]} rounded shimmer`} />
        <div className="h-2.5 w-12 rounded shimmer" />
      </div>
      <div className="flex items-baseline gap-1.5 shrink-0">
        <div className={`h-4 ${priceWidths[index % priceWidths.length]} rounded shimmer`} />
        <div className="h-2.5 w-7 rounded shimmer" />
      </div>
    </div>
  );
}