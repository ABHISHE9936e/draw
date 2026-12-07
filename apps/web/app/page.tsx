"use client";

import Link from "next/link";
import { FeatureGrid } from "../components/landing/FeatureGrid";
import { HeroPreview } from "../components/landing/HeroPreview";
import { TopNav } from "../components/layout/TopNav";
import { useAuth } from "../hooks/useAuth";

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <TopNav
        rightSlot={
          user ? (
            <>
              <span className="hidden text-xs text-zinc-500 sm:inline">
                {user.email}
              </span>
              <Link
                href="/workspace"
                className="inline-flex h-8 items-center rounded-md bg-zinc-900 px-3.5 text-xs font-medium text-zinc-50 transition-colors hover:bg-zinc-800"
              >
                Open Workspace
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/signin"
                className="inline-flex h-8 items-center rounded-md px-3 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="inline-flex h-8 items-center rounded-md bg-zinc-900 px-3.5 text-xs font-medium text-zinc-50 transition-colors hover:bg-zinc-800"
              >
                Get started
              </Link>
            </>
          )
        }
      />

      <main className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-[11px] font-medium tracking-wide text-zinc-600 uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-zinc-900" />
              Real-time room chat
            </div>

            <h1 className="mt-5 text-4xl font-semibold tracking-tight text-zinc-950 sm:text-5xl">
              Focused rooms for fast, persistent team conversations.
            </h1>

            <p className="mt-4 max-w-lg text-base leading-relaxed text-zinc-600">
              Create dedicated rooms, invite teammates by room ID or slug, and
              chat in real time over WebSockets with every message persisted.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={user ? "/workspace" : "/signup"}
                className="inline-flex h-10 items-center justify-center rounded-md bg-zinc-900 px-5 text-sm font-medium text-zinc-50 shadow-xs transition-colors hover:bg-zinc-800"
              >
                {user ? "Enter workspace" : "Create free account"}
              </Link>
              <Link
                href="/signin"
                className="inline-flex h-10 items-center justify-center rounded-md border border-zinc-300 bg-white px-5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100"
              >
                Sign in
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroPreview />
          </div>
        </div>

        <FeatureGrid />
      </main>
    </div>
  );
}
