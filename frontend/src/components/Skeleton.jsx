export function ProductCardSkeleton({ dark }) {
  return (
    <div className={`rounded-xl border overflow-hidden ${dark ? "bg-neutral-950 border-neutral-800" : "bg-white border-neutral-200"}`}>
      <div className={`h-32 relative overflow-hidden ${dark ? "bg-neutral-900" : "bg-neutral-100"}`}>
        <div
          className="absolute inset-0 -translate-x-full animate-shimmer"
          style={{
            background: dark
              ? "linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)"
              : "linear-gradient(90deg, transparent, rgba(0,0,0,0.05), transparent)",
          }}
        />
      </div>
      <div className="p-3 flex flex-col gap-2">
        <div className={`h-2.5 w-16 rounded-full ${dark ? "bg-neutral-800" : "bg-neutral-200"}`} />
        <div className={`h-3.5 w-4/5 rounded-full ${dark ? "bg-neutral-800" : "bg-neutral-200"}`} />
        <div className={`h-3 w-3/5 rounded-full ${dark ? "bg-neutral-800" : "bg-neutral-200"}`} />
        <div className="flex items-center justify-between mt-2">
          <div className={`h-4 w-12 rounded-full ${dark ? "bg-neutral-800" : "bg-neutral-200"}`} />
          <div className={`h-7 w-16 rounded-lg ${dark ? "bg-neutral-800" : "bg-neutral-200"}`} />
        </div>
      </div>
    </div>
  );
}

export default function GridSkeleton({ dark, count = 8 }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} dark={dark} />
      ))}
    </div>
  );
}
