import React from "react";

interface AuthCardProps {
  title: string;
  subtitle: string;
  error: string | null;
  children: React.ReactNode;
}

export function AuthCard({ title, subtitle, error, children }: AuthCardProps) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-7 shadow-xs">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
            {title}
          </h1>
          <p className="mt-1 text-xs text-zinc-500">{subtitle}</p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-md border border-zinc-300 bg-zinc-100 px-3 py-2 text-xs text-zinc-900"
          >
            {error}
          </div>
        )}

        {children}
      </div>
    </main>
  );
}
