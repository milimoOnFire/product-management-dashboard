interface TableSkeletonProps {
  rows?: number;
}

export function TableSkeleton({ rows = 8 }: TableSkeletonProps) {
  return (
    <div
      className="overflow-hidden rounded-lg border border-slate-200"
      role="status"
      aria-label="Loading products"
    >
      <div className="h-11 border-b border-slate-200 bg-slate-50" />
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 border-b border-slate-200 px-4 py-4 last:border-b-0"
        >
          <div className="h-4 w-20 animate-pulse rounded bg-slate-200" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-2/5 animate-pulse rounded bg-slate-200" />
            <div className="h-3 w-3/5 animate-pulse rounded bg-slate-100" />
          </div>
          <div className="h-5 w-16 animate-pulse rounded-full bg-slate-200" />
          <div className="h-4 w-14 animate-pulse rounded bg-slate-200" />
          <div className="h-8 w-28 animate-pulse rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
