"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Product } from "@/lib/data/kenya-data";
import { formatKSh } from "@/lib/utils";

interface FlatGridFallbackProps {
  products: Product[];
}

export function FlatGridFallback({ products }: FlatGridFallbackProps) {
  return (
    <div className="min-h-screen bg-[#F2F2F4] text-[#111111] pt-24 pb-20 px-4 sm:px-8 max-w-7xl mx-auto">
      {/* Editorial Header */}
      <div className="border-b border-[#111111] pb-6 mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] font-gallery-body uppercase tracking-[0.25em] text-[#777780]">
            EDITORIAL ARCHIVE &bull; CATALOGUE RAISONNÉ
          </span>
          <h1 className="font-gallery-heading text-3xl sm:text-5xl text-[#111111] uppercase tracking-tight font-extrabold mt-1">
            SELECTED EDITIONS & WORKS
          </h1>
        </div>
        <p className="font-gallery-body text-xs text-[#55555F] max-w-xs sm:text-right">
          Curated collection of museum-grade archival prints, sculptural objects, and certified artisan goods.
        </p>
      </div>

      {/* Grid of Framed Artworks */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 sm:gap-10">
        {products.map((product, idx) => (
          <Link
            key={product.id}
            href={`/products/${product.slug}`}
            className="group flex flex-col bg-[#FAF9F6] border border-[#E6E6EA] p-4 transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
          >
            {/* Framed Image Container */}
            <div className="relative w-full aspect-[4/5] bg-[#ECECF0] overflow-hidden border border-[#DFDFE4]">
              <Image
                src={product.images[0] || "/placeholder.png"}
                alt={product.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                loading={idx < 4 ? "eager" : "lazy"}
              />
              <div className="absolute top-2 left-2">
                <span className="px-2 py-0.5 text-[9px] font-gallery-heading tracking-wider uppercase font-semibold bg-[#111111] text-white">
                  EDITION OF 25
                </span>
              </div>
            </div>

            {/* Placard details */}
            <div className="mt-4 pt-2 border-t border-[#EAEAEF] flex flex-col space-y-1">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-gallery-heading text-sm text-[#111111] uppercase tracking-tight font-bold truncate">
                  {product.title}
                </h3>
                <span className="font-gallery-body text-xs font-bold text-[#111111] whitespace-nowrap">
                  {formatKSh(product.price)}
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#777780] font-gallery-body">
                <span>{product.businessName}</span>
                <span className="text-[#111111] font-semibold text-[10px] uppercase tracking-wider group-hover:underline">
                  VIEW WORK &rarr;
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
