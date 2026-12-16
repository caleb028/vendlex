"use client";

import React, { useEffect, useState } from "react";
import { motion, useSpring } from "framer-motion";

interface GalleryCursorProps {
  isHoveringProduct: boolean;
  hoverLabel?: string;
  isDragging?: boolean;
}

export function GalleryCursor({
  isHoveringProduct,
  hoverLabel = "VIEW",
  isDragging = false,
}: GalleryCursorProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isTouch, setIsTouch] = useState(false);

  const springConfig = { damping: 28, stiffness: 350, mass: 0.5 };
  const cursorX = useSpring(-100, springConfig);
  const cursorY = useSpring(-100, springConfig);

  useEffect(() => {
    // Detect touch device
    if (typeof window !== "undefined" && ("ontouchstart" in window || navigator.maxTouchPoints > 0)) {
      setIsTouch(true);
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      if (!isVisible) setIsVisible(true);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [cursorX, cursorY, isVisible]);

  if (isTouch || !isVisible) return null;

  return (
    <motion.div
      className="pointer-events-none fixed top-0 left-0 z-50 mix-blend-difference"
      style={{
        x: cursorX,
        y: cursorY,
        translateX: "-50%",
        translateY: "-50%",
      }}
    >
      <motion.div
        animate={{
          scale: isDragging ? 0.75 : isHoveringProduct ? 1.9 : 1,
          opacity: 1,
        }}
        transition={{ type: "spring", stiffness: 400, damping: 28 }}
        className={`flex items-center justify-center rounded-full border border-white text-white transition-colors duration-200 ${
          isHoveringProduct
            ? "w-14 h-14 bg-white/20 backdrop-blur-[2px]"
            : "w-6 h-6 bg-transparent"
        }`}
      >
        {isHoveringProduct ? (
          <span className="font-gallery-heading text-[10px] tracking-widest uppercase font-bold text-white">
            {hoverLabel}
          </span>
        ) : (
          <div className="w-1.5 h-1.5 rounded-full bg-white" />
        )}
      </motion.div>
    </motion.div>
  );
}
