export default function ProfilLoading() {
  return (
    <div className="pb-8 animate-in fade-in duration-300">
      {/* Header skeleton */}
      <div className="px-6 pt-12">
        <div className="h-10 w-32 rounded-lg shimmer" />
      </div>

      {/* User info card skeleton */}
      <div className="px-6 mt-8">
        <div className="bg-surface border border-line rounded-2xl p-5 flex items-center gap-4">
          <div className="w-14 h-14 rounded-full shimmer shrink-0" />
          <div className="flex-1 min-w-0 space-y-2">
            <div className="h-4 w-40 rounded shimmer" />
            <div className="h-3 w-52 rounded shimmer" />
            <div className="h-3 w-32 rounded shimmer" />
          </div>
        </div>
      </div>

      {/* Sekcija 1 */}
      <SkeletonSection labelWidth="w-14" rows={3} />

      {/* Sekcija 2 */}
      <SkeletonSection labelWidth="w-24" rows={2} />

      {/* Sekcija 3 */}
      <SkeletonSection labelWidth="w-16" rows={2} />

      {/* Akcije */}
      <div className="mt-8 border-t border-line">
        <SkeletonRow />
        <SkeletonRow />
      </div>
    </div>
  );
}

function SkeletonSection({
  labelWidth,
  rows,
}: {
  labelWidth: string;
  rows: number;
}) {
  return (
    <div className="mt-8">
      <div className="px-6 mb-3">
        <div className={`h-2.5 ${labelWidth} rounded shimmer`} />
      </div>
      <div className="border-t border-line">
        {Array.from({ length: rows }).map((_, i) => (
          <SkeletonRow key={i} />
        ))}
      </div>
    </div>
  );
}

function SkeletonRow() {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-line">
      <div className="flex items-center gap-3">
        <div className="w-4 h-4 rounded shimmer" />
        <div className="h-4 w-28 rounded shimmer" />
      </div>
      <div className="w-3 h-3 rounded shimmer" />
    </div>
  );
}