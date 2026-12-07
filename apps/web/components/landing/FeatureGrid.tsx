const FEATURES = [
  {
    title: "Authenticated Rooms",
    description:
      "JWT-backed signup, sign-in, and room creation with dedicated room IDs and slugs.",
  },
  {
    title: "Real-Time Room Chat",
    description:
      "Instant message delivery across participants connected to the same WebSocket room.",
  },
  {
    title: "Persisted History",
    description:
      "Messages save automatically to PostgreSQL and reload whenever you open or sync a room.",
  },
] as const;

export function FeatureGrid() {
  return (
    <section className="mt-20 grid gap-4 border-t border-zinc-200 pt-10 md:grid-cols-3">
      {FEATURES.map((feature) => (
        <div
          key={feature.title}
          className="rounded-lg border border-zinc-200 bg-white p-5"
        >
          <h2 className="text-sm font-semibold text-zinc-900">
            {feature.title}
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
            {feature.description}
          </p>
        </div>
      ))}
    </section>
  );
}
