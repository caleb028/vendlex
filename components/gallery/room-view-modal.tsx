"use client";

import React, { useState } from "react";
import Image from "next/image";
import { X, Check } from "lucide-react";
import { Product } from "@/lib/data/kenya-data";

interface RoomViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  selectedSize: string;
  selectedFrame: string;
}

const ROOM_PREVIEWS = [
  {
    id: "minimalist-loft",
    name: "Architectural Studio Loft",
    wallBg: "#EDEDF0",
    floorBg: "#C4C4CA",
    furniture: "Minimalist Teak Credenza & Gallery Bench",
  },
  {
    id: "modern-living",
    name: "Contemporary Living Room",
    wallBg: "#F4F3F0",
    floorBg: "#BCB6AC",
    furniture: "Eames Lounge & Travertine Low Table",
  },
  {
    id: "gallery-space",
    name: "Curated White Cube Gallery",
    wallBg: "#FFFFFF",
    floorBg: "#D1D1D6",
    furniture: "Sculptural Pedestal & Concrete Floor",
  },
];

export function RoomViewModal({
  isOpen,
  onClose,
  product,
  selectedSize,
  selectedFrame,
}: RoomViewModalProps) {
  const [activeRoomIndex, setActiveRoomIndex] = useState(0);
  const activeRoom = ROOM_PREVIEWS[activeRoomIndex];

  if (!isOpen) return null;

  // Frame styles based on selected option
  const frameBorderClass =
    selectedFrame === "Solid Black Oak"
      ? "border-[#141416] bg-[#141416]"
      : selectedFrame === "Natural Ash"
      ? "border-[#C8B29B] bg-[#C8B29B]"
      : selectedFrame === "White Matte"
      ? "border-[#EFEFEF] bg-[#EFEFEF]"
      : "border-[#141416] bg-transparent"; // Unframed

  // Size scale relative to room wall
  const scaleStyle =
    selectedSize.includes("A1")
      ? "w-[260px] sm:w-[340px] md:w-[380px]"
      : selectedSize.includes("A2")
      ? "w-[210px] sm:w-[270px] md:w-[310px]"
      : "w-[170px] sm:w-[210px] md:w-[240px]"; // A3

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl bg-[#F2F2F4] text-[#111111] rounded-sm overflow-hidden shadow-2xl flex flex-col">
        {/* Header Bar */}
        <div className="px-6 py-4 border-b border-[#DFDFE5] flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-gallery-body uppercase tracking-[0.2em] text-[#777780]">
              SCALE SIMULATOR
            </span>
            <span className="text-[11px] font-gallery-heading uppercase font-bold text-[#111111]">
              {product.title} &bull; {selectedSize} &bull; {selectedFrame}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1 text-[#111111] hover:opacity-60 transition-opacity"
            aria-label="Close room preview"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Room Visualizer Canvas */}
        <div
          className="relative w-full h-[52vh] sm:h-[62vh] overflow-hidden flex flex-col justify-end transition-colors duration-500"
          style={{ backgroundColor: activeRoom.wallBg }}
        >
          {/* Subtle architectural wall shadows and lighting */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at 50% 20%, rgba(255,255,255,0.8) 0%, transparent 70%), linear-gradient(to right, rgba(0,0,0,0.06), transparent 15%, transparent 85%, rgba(0,0,0,0.08))",
            }}
          />

          {/* Wall Mounted Artwork with Frame & Shadow */}
          <div className="absolute top-[38%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center">
            <div
              className={`relative p-2.5 sm:p-3 transition-all duration-300 shadow-[0_20px_45px_rgba(0,0,0,0.22)] ${scaleStyle} ${frameBorderClass}`}
              style={{
                backgroundColor: "#FAF9F6", // Off-white mat
              }}
            >
              <div className="relative w-full aspect-[4/5] overflow-hidden bg-white">
                <Image
                  src={product.images[0] || "/placeholder.png"}
                  alt={product.title}
                  fill
                  className="object-cover"
                />
              </div>
            </div>

            {/* Dimension Label Plaque below frame */}
            <div className="mt-3 px-2 py-0.5 bg-[#111111]/80 backdrop-blur-sm text-white text-[9px] font-gallery-body tracking-wider uppercase">
              {selectedSize} &bull; {selectedFrame}
            </div>
          </div>

          {/* Room Floor with Horizon & Horizon Blur */}
          <div
            className="w-full h-[32%] z-0 relative flex items-start justify-center border-t border-black/10"
            style={{ backgroundColor: activeRoom.floorBg }}
          >
            {/* Minimalist Floor Furniture Silhouette (Gallery Credenza / Bench) */}
            <div className="w-[58%] sm:w-[50%] h-12 sm:h-16 mt-[-20px] bg-[#1E1E22] rounded-t-sm shadow-xl flex items-center justify-center">
              <span className="text-[9px] font-gallery-body uppercase tracking-[0.2em] text-[#888892]">
                {activeRoom.furniture}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Room Selectors & Controls */}
        <div className="px-6 py-4 bg-white border-t border-[#DFDFE5] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-gallery-body uppercase tracking-wider text-[#777780] mr-2">
              ENVIRONMENT:
            </span>
            {ROOM_PREVIEWS.map((room, idx) => (
              <button
                key={room.id}
                onClick={() => setActiveRoomIndex(idx)}
                className={`px-3 py-1.5 text-[11px] font-gallery-heading uppercase tracking-wider transition-all border ${
                  activeRoomIndex === idx
                    ? "border-[#111111] bg-[#111111] text-white"
                    : "border-[#D6D6DD] text-[#55555F] hover:border-[#111111]"
                }`}
              >
                {room.name}
              </button>
            ))}
          </div>

          <div className="text-[11px] text-[#777780] font-gallery-body">
            Rendered at 1:1 architectural scale ratio.
          </div>
        </div>
      </div>
    </div>
  );
}
