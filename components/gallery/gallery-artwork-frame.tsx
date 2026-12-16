"use client";

import React from "react";
import Image from "next/image";
import { formatKSh } from "@/lib/utils";
import { Product } from "@/lib/data/kenya-data";
import { GalleryCollection } from "./gallery-types";

interface GalleryArtworkFrameProps {
  product: Product;
  collection: GalleryCollection;
  index: number;
  totalItems: number;
  currentAngle: number;
  angularSpacing: number;
  radius: number;
  isHovered: boolean;
  onHover: (hovered: boolean) => void;
  onClick: () => void;
  isTransitioningToThis: boolean;
  isAnyTransitioning: boolean;
}

export function GalleryArtworkFrame({
  product,
  collection,
  index,
  totalItems,
  currentAngle,
  angularSpacing,
  radius,
  isHovered,
  onHover,
  onClick,
  isTransitioningToThis,
  isAnyTransitioning,
}: GalleryArtworkFrameProps) {
  // Angular position of this artwork relative to the camera
  const itemBaseAngle = index * angularSpacing;
  const relativeAngle = itemBaseAngle - currentAngle; // in radians
  const relDeg = (relativeAngle * 180) / Math.PI;

  // Don't render items completely behind the viewer
  const isVisibleInHemisphere = Math.abs(relDeg) < 95;
  if (!isVisibleInHemisphere && !isTransitioningToThis) {
    return null;
  }

  // Cylindrical coordinate geometry
  // X: sideways along the circle
  // Z: distance into/away from viewer (0 at closest point, negative further away)
  const x = radius * Math.sin(relativeAngle);
  const z = radius * (Math.cos(relativeAngle) - 1);
  const rotY = -relDeg;

  // Atmospheric perspective: items further away fade slightly
  const depthFactor = Math.max(0.18, Math.cos(relativeAngle));
  const baseOpacity = isAnyTransitioning
    ? isTransitioningToThis
      ? 1
      : 0
    : depthFactor;

  // Hover pull & brightness lift
  const hoverZ = isHovered ? 45 : 0;
  const hoverScale = isHovered ? 1.05 : 1;
  const hoverBrightness = isHovered ? "brightness(1.1)" : "brightness(1)";

  // Shared element transition state:
  const transitionTransform = isTransitioningToThis
    ? `translate3d(0px, 0px, 450px) rotateY(0deg) scale(1.6)`
    : `translate3d(${x.toFixed(1)}px, 0px, ${(z + hoverZ).toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) scale(${hoverScale})`;

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      style={{
        transform: transitionTransform,
        opacity: baseOpacity,
        filter: hoverBrightness,
        transition: isAnyTransitioning
          ? "transform 0.8s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.5s ease"
          : "transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1), filter 0.2s ease, opacity 0.3s ease",
        willChange: "transform, opacity",
      }}
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer select-none group"
    >
      {/* Framed Artwork Container */}
      <div className="relative flex flex-col items-center">
        {/* Gallery Wall Shadow under frame */}
        <div
          className={`relative bg-[#F9F9FB] border-[6px] border-[#18181A] rounded-sm p-4 sm:p-5 transition-shadow duration-300 ${
            isHovered ? "gallery-artwork-hover-shadow" : "gallery-artwork-shadow"
          }`}
          style={{
            width: "clamp(260px, 28vw, 360px)",
            backgroundColor: "#FAF9F6", // Museum archival off-white mat board
          }}
        >
          {/* Mat Board Inset Border */}
          <div className="relative border border-[#DFDFE4] p-1.5 sm:p-2 bg-white">
            {/* Aspect Ratio Frame */}
            <div className="relative w-full aspect-[4/5] overflow-hidden bg-[#ECECF0]">
              <Image
                src={product.images[0] || "/placeholder.png"}
                alt={product.title}
                fill
                sizes="(max-width: 768px) 280px, 400px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                priority={index < 5}
                loading={index < 5 ? "eager" : "lazy"}
              />

              {/* Museum archival glass reflection sheen */}
              <div
                className="absolute inset-0 pointer-events-none opacity-40 group-hover:opacity-20 transition-opacity"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.05) 40%, transparent 60%)",
                }}
              />

              {/* Saturated Accent Pill Tag */}
              <div className="absolute top-2 left-2 z-10">
                <span
                  style={{
                    backgroundColor: collection.paletteAccent || "#111111",
                    color: "#FFFFFF",
                  }}
                  className="px-2 py-0.5 text-[9px] font-gallery-heading tracking-wider uppercase font-semibold rounded-none shadow-sm"
                >
                  {collection.name}
                </span>
              </div>
            </div>
          </div>

          {/* Museum Placard / Gallery Card below artwork */}
          <div className="mt-3 pt-2 border-t border-[#EAEAEF] flex flex-col space-y-0.5">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-gallery-heading text-xs sm:text-sm text-[#111111] truncate tracking-tight uppercase font-bold">
                {product.title}
              </h3>
              <span className="font-gallery-body text-[11px] font-bold text-[#111111] whitespace-nowrap">
                {formatKSh(product.price)}
              </span>
            </div>

            <div className="flex items-center justify-between text-[10px] text-[#55555A] font-gallery-body">
              <span>{product.businessName || "VendLex Edition"}</span>
              <span className="text-[#888890] tracking-wider uppercase font-medium">
                Ed. 25
              </span>
            </div>
          </div>
        </div>

        {/* Ambient Floor Shadow / Reflection beneath artwork */}
        <div
          className="w-[85%] h-6 mt-4 rounded-full blur-[9px] bg-black/15 pointer-events-none transition-opacity duration-300"
          style={{
            transform: `scaleY(0.3) translateY(${isHovered ? "10px" : "0px"})`,
            opacity: depthFactor * (isHovered ? 0.35 : 0.2),
          }}
        />
      </div>
    </div>
  );
}
