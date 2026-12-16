import { cn } from "@/lib/utils";

type OperatorLoadingSkeletonProps = {
  variant?: "page" | "table" | "details" | "metrics" | "cards" | "list" | "management";
  label?: string;
  className?: string;
};

function SkeletonBar({ className }: { className: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-md bg-muted", className)} />;
}

function TableSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
      <div className="grid grid-cols-2 gap-4 border-b border-border bg-muted/40 px-5 py-4 sm:grid-cols-4">
        <SkeletonBar className="h-3 w-24" />
        <SkeletonBar className="hidden h-3 w-32 sm:block" />
        <SkeletonBar className="h-3 w-20" />
        <SkeletonBar className="hidden h-3 w-24 sm:block" />
      </div>
      <div className="divide-y divide-border">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="grid grid-cols-2 items-center gap-4 px-5 py-4 sm:grid-cols-4">
            <SkeletonBar className="h-4 w-28 max-w-full" />
            <SkeletonBar className="hidden h-4 w-40 max-w-full sm:block" />
            <SkeletonBar className="h-6 w-20 rounded-full" />
            <SkeletonBar className="hidden h-4 w-24 sm:block" />
          </div>
        ))}
      </div>
    </div>
  );
}

function MetricsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-card">
          <SkeletonBar className="h-3 w-28" />
          <SkeletonBar className="h-8 w-16" />
          <SkeletonBar className="h-3 w-36 max-w-full" />
        </div>
      ))}
    </div>
  );
}

function DetailsSkeleton() {
  return (
    <div className="space-y-4">
      <section className="space-y-6 rounded-xl border border-border bg-card p-5 shadow-card sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-3">
            <SkeletonBar className="h-3 w-28" />
            <SkeletonBar className="h-6 w-48 max-w-full" />
          </div>
          <SkeletonBar className="h-8 w-24 rounded-full" />
        </div>
        <div className="grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="space-y-2">
              <SkeletonBar className="h-3 w-24" />
              <SkeletonBar className="h-4 w-40 max-w-full" />
            </div>
          ))}
        </div>
      </section>
      <section className="space-y-3 rounded-xl border border-border bg-card p-5 shadow-card sm:p-6">
        <SkeletonBar className="h-5 w-36" />
        <SkeletonBar className="h-4 w-full" />
        <SkeletonBar className="h-4 w-3/4 max-w-full" />
      </section>
    </div>
  );
}

function CardsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {Array.from({ length: 4 }, (_, index) => (
        <section key={index} className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <SkeletonBar className="h-4 w-32" />
              <SkeletonBar className="h-3 w-44 max-w-full" />
            </div>
            <SkeletonBar className="h-6 w-20 rounded-full" />
          </div>
          <SkeletonBar className="h-4 w-full" />
          <SkeletonBar className="h-4 w-4/5 max-w-full" />
          <div className="border-t border-border pt-3">
            <SkeletonBar className="h-4 w-28" />
          </div>
        </section>
      ))}
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card shadow-card">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="flex items-center gap-3 px-4 py-3">
          <SkeletonBar className="size-9 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <SkeletonBar className="h-4 w-36 max-w-full" />
            <SkeletonBar className="h-3 w-48 max-w-full" />
          </div>
          <SkeletonBar className="h-6 w-16 shrink-0 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function OperatorLoadingSkeleton({
  variant = "table",
  label = "Loading operator data",
  className,
}: OperatorLoadingSkeletonProps) {
  return (
    <div role="status" aria-label={label} aria-busy="true" className={cn("space-y-4", className)}>
      <span className="sr-only">{label}</span>
      {variant === "page" ? (
        <>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-3">
              <SkeletonBar className="h-3 w-32" />
              <SkeletonBar className="h-8 w-64 max-w-full" />
              <SkeletonBar className="h-4 w-80 max-w-full" />
            </div>
            <SkeletonBar className="h-10 w-32 rounded-lg" />
          </div>
          <MetricsSkeleton />
          <TableSkeleton />
        </>
      ) : variant === "table" ? (
        <TableSkeleton />
      ) : variant === "details" ? (
        <DetailsSkeleton />
      ) : variant === "metrics" ? (
        <MetricsSkeleton />
      ) : variant === "list" ? (
        <ListSkeleton />
      ) : variant === "management" ? (
        <>
          <MetricsSkeleton />
          <TableSkeleton />
        </>
      ) : (
        <CardsSkeleton />
      )}
    </div>
  );
}
