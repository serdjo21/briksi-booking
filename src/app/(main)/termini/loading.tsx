export default function TerminiLoading() {
  return (
    <div className="pb-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="px-6 pt-12 mb-8">
        <div className="h-10 w-48 rounded-lg shimmer" />
        <div className="h-3 w-56 rounded shimmer mt-4" />
      </div>

      {/* Tab segmented control */}
      <div className="px-6 mb-6">
        <div className="bg-surface border border-line rounded-full p-1 flex gap-1">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex-1 py-2 flex justify-center">
              <div className="h-3 w-16 rounded shimmer" />
            </div>
          ))}
        </div>
      </div>

      {/* Booking cards */}
      <div className="px-6 space-y-3">
        <SkeletonBookingCard />
        <SkeletonBookingCard />
        <SkeletonBookingCard />
      </div>
    </div>
  );
}

function SkeletonBookingCard() {
  return (
    <div className="bg-surface border border-line rounded-2xl p-5">
      {/* Header sa datumom i status badge */}
      <div className="flex items-start justify-between gap-3 mb-4 pb-4 border-b border-dashed border-line">
        <div className="flex-1 min-w-0 space-y-2">
          <div className="h-5 w-44 rounded shimmer" />
          <div className="h-3 w-24 rounded shimmer" />
        </div>
        <div className="h-5 w-20 rounded-full shimmer shrink-0" />
      </div>

      {/* Service info */}
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0 space-y-2">
          <div className="h-4 w-32 rounded shimmer" />
          <div className="h-2.5 w-12 rounded shimmer" />
        </div>
        <div className="flex items-baseline gap-1.5 shrink-0 ml-3">
          <div className="h-4 w-12 rounded shimmer" />
          <div className="h-2.5 w-7 rounded shimmer" />
        </div>
      </div>
    </div>
  );
}