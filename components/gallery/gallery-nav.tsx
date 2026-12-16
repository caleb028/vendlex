"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/store/cart-store";
import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";

interface GalleryNavProps {
  viewMode?: "3d" | "grid";
  onToggleViewMode?: (mode: "3d" | "grid") => void;
}

export function GalleryNav({ viewMode = "3d", onToggleViewMode }: GalleryNavProps) {
  const { itemCount, setIsCartOpen } = useCart();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [currency, setCurrency] = useState<"KES" | "USD">("KES");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/marketplace?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-4 sm:px-8 py-4 sm:py-5 flex items-center justify-between text-[#111111] pointer-events-auto select-none backdrop-blur-md bg-[#F2F2F4]/80 border-b border-[#E6E6EA]/60">
      {/* Left Minimal Navigation */}
      <nav className="flex items-center space-x-4 sm:space-x-7 text-[11px] sm:text-[12px] font-gallery-body font-medium tracking-wide">
        <Link
          href="/"
          className="font-gallery-heading text-sm sm:text-base font-extrabold tracking-tight text-[#111111] uppercase mr-2 sm:mr-3 hover:opacity-75 transition-opacity"
        >
          VENDLEX
        </Link>
        <Link
          href="/"
          className="hover:opacity-60 transition-opacity uppercase tracking-wider text-[#111111]"
        >
          Home
        </Link>
        <Link
          href="/marketplace"
          className="hover:opacity-60 transition-opacity uppercase tracking-wider text-[#111111]"
        >
          Shop
        </Link>
        <Link
          href="/pricing"
          className="hidden md:inline-block hover:opacity-60 transition-opacity uppercase tracking-wider text-[#111111]"
        >
          Info
        </Link>
        <Link
          href="/marketplace?sort=newest"
          className="hidden md:inline-block hover:opacity-60 transition-opacity uppercase tracking-wider text-[#111111]"
        >
          Archive
        </Link>
        <Link
          href="/help"
          className="hidden sm:inline-block hover:opacity-60 transition-opacity uppercase tracking-wider text-[#111111]"
        >
          Help
        </Link>
      </nav>

      {/* Right Minimal Navigation */}
      <div className="flex items-center space-x-3 sm:space-x-5 text-[11px] sm:text-[12px] font-gallery-body font-medium">
        {/* Gallery 3D / Grid View Mode Toggle */}
        {onToggleViewMode && (
          <button
            onClick={() => onToggleViewMode(viewMode === "3d" ? "grid" : "3d")}
            className="hidden sm:flex items-center px-2.5 py-1 text-[10px] font-gallery-heading tracking-widest uppercase border border-[#111111]/30 hover:border-[#111111] rounded-none transition-colors"
            title="Toggle between 3D Curved Gallery and Flat Editorial Grid"
          >
            {viewMode === "3d" ? "VIEW GRID" : "VIEW 3D ROOM"}
          </button>
        )}

        {/* Search Toggle Button */}
        {searchOpen ? (
          <form onSubmit={handleSearchSubmit} className="flex items-center border-b border-[#111111] pb-0.5">
            <input
              type="text"
              autoFocus
              placeholder="SEARCH ARCHIVE..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-[11px] font-gallery-body placeholder:text-[#888890] text-[#111111] focus:outline-none w-28 sm:w-44 uppercase"
            />
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="text-[#111111] hover:opacity-60 ml-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </form>
        ) : (
          <button
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-1 hover:opacity-60 transition-opacity uppercase tracking-wider text-[#111111]"
          >
            <Search className="w-3 h-3" />
            <span className="hidden sm:inline">Search</span>
          </button>
        )}

        {/* Currency Switcher */}
        <button
          onClick={() => setCurrency(currency === "KES" ? "USD" : "KES")}
          className="hover:opacity-60 transition-opacity uppercase tracking-wider text-[#111111]"
        >
          {currency}
        </button>

        {/* Small Dark "Bag" Pill */}
        <button
          onClick={() => setIsCartOpen(true)}
          className="flex items-center gap-1.5 bg-[#111111] hover:bg-black text-white px-3 sm:px-3.5 py-1.5 rounded-full font-gallery-body text-[11px] tracking-wider uppercase font-semibold transition-all transform active:scale-95 shadow-sm"
        >
          <span>Bag</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span className="font-bold">{itemCount}</span>
        </button>
      </div>
    </header>
  );
}
