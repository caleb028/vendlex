"use client";

import React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { GalleryCollection } from "./gallery-types";

interface GalleryBottomCaptionProps {
  currentCollection: GalleryCollection;
  onEnterCollection?: (collectionId: string) => void;
  itemCount: number;
  currentIndex: number;
}

export function GalleryBottomCaption({
  currentCollection,
  onEnterCollection,
  itemCount,
  currentIndex,
}: GalleryBottomCaptionProps) {
  return (
    <div className="absolute bottom-6 sm:bottom-10 left-0 right-0 z-30 pointer-events-none flex flex-col items-center justify-center text-center px-4">
      {/* Current Collection & Caption Tagline */}
      <div className="pointer-events-auto max-w-xl mx-auto flex flex-col items-center space-y-1.5">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentCollection.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] as const }}
            className="flex flex-col items-center space-y-1"
          >
            {/* Collection Index & Total */}
            <div className="flex items-center gap-2 text-[10px] font-gallery-body uppercase tracking-[0.2em] text-[#777780]">
              <span>ROOM 0{currentCollection.index + 1}</span>
              <span>&bull;</span>
              <span>{currentCollection.name}</span>
            </div>

            {/* Bold Condensed Uppercase Headline */}
            <h2 className="font-gallery-heading text-lg sm:text-2xl md:text-3xl text-[#111111] uppercase tracking-tight font-extrabold leading-none">
              {currentCollection.tagline}
            </h2>

            {/* Underlined "ENTER THE COLLECTION" Link */}
            <div className="pt-0.5">
              <Link
                href={`/marketplace?category=${encodeURIComponent(currentCollection.name)}`}
                onClick={() => onEnterCollection?.(currentCollection.id)}
                className="group inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-gallery-heading uppercase tracking-widest text-[#111111] font-bold"
              >
                <span className="relative pb-0.5">
                  ENTER THE COLLECTION
                  <span className="absolute left-0 bottom-0 w-full h-[1.5px] bg-[#111111] transition-transform duration-300 origin-left group-hover:scale-x-110" />
                </span>
                <span className="text-xs transition-transform duration-300 group-hover:translate-x-1">
                  &rarr;
                </span>
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
