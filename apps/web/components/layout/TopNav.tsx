import React from "react";
import { BrandMark } from "../BrandMark";

export function TopNav({ rightSlot }: { rightSlot?: React.ReactNode }) {
  return (
    <header className="border-b border-zinc-200 bg-white/85 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
        <BrandMark href="/" />
        {rightSlot ? <nav className="flex items-center gap-3">{rightSlot}</nav> : null}
      </div>
    </header>
  );
}
