import Link from "next/link";

export function BrandMark({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 text-zinc-900 transition-opacity hover:opacity-80"
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-300 bg-zinc-900 text-zinc-50 shadow-xs">
        <svg
          width="15"
          height="15"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="2.25"
            y="2.25"
            width="7.5"
            height="7.5"
            rx="1.25"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <circle
            cx="10.5"
            cy="10.5"
            r="3.25"
            stroke="currentColor"
            strokeWidth="1.4"
            fill="#18181b"
          />
        </svg>
      </span>
      <span className="text-sm font-semibold tracking-tight text-zinc-900">
        Draftboard
      </span>
    </Link>
  );
}
