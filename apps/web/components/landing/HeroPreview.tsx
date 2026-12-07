export function HeroPreview() {
  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-50 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-zinc-900" />
          <span className="font-mono text-xs text-zinc-600">
            room / engineering-sync
          </span>
        </div>
        <span className="rounded border border-zinc-200 bg-white px-2 py-0.5 font-mono text-[10px] text-zinc-500">
          WS LIVE
        </span>
      </div>

      <div className="space-y-3 bg-zinc-50/50 p-5">
        <div className="max-w-xs rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5">
          <p className="text-[10px] font-medium text-zinc-500">
            alex@company.com
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-zinc-800">
            Created the sprint room. Can everyone see the history loading?
          </p>
        </div>

        <div className="ml-auto max-w-xs rounded-lg border border-zinc-300 bg-zinc-100 px-3.5 py-2.5">
          <p className="text-[10px] font-medium text-zinc-500">
            jane@company.com
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-zinc-900">
            Yes, synced cleanly and WebSocket messages are coming through in
            real time.
          </p>
        </div>

        <div className="max-w-xs rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5">
          <p className="text-[10px] font-medium text-zinc-500">
            alex@company.com
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-zinc-800">
            Great, everything is persisted to PostgreSQL.
          </p>
        </div>
      </div>
    </div>
  );
}
