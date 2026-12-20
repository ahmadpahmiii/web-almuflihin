export default function AdminDashboardLoading() {
  return (
    <div className="min-h-dvh bg-canvas px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-[8px] border border-border bg-surface p-6">
          <div className="h-7 w-56 animate-pulse rounded-[6px] bg-surface-subtle" />
          <div className="mt-2 h-4 w-96 max-w-full animate-pulse rounded-[6px] bg-surface-subtle" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {["stat-1", "stat-2", "stat-3"].map((item) => (
            <div
              key={item}
              className="rounded-[8px] border border-border bg-surface p-5"
            >
              <div className="h-4 w-28 animate-pulse rounded-[6px] bg-surface-subtle" />
              <div className="mt-3 h-7 w-20 animate-pulse rounded-[6px] bg-surface-subtle" />
            </div>
          ))}
        </div>

        <div className="rounded-[8px] border border-border bg-surface p-6">
          <div className="h-5 w-44 animate-pulse rounded-[6px] bg-surface-subtle" />
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {["card-1", "card-2", "card-3", "card-4", "card-5", "card-6"].map(
              (item) => (
                <div
                  key={item}
                  className="h-24 animate-pulse rounded-[8px] border border-border bg-surface-subtle"
                />
              ),
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
