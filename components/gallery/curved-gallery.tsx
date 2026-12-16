"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Product } from "@/lib/data/kenya-data";
import { GalleryArtworkFrame } from "./gallery-artwork-frame";
import { GalleryBottomCaption } from "./gallery-bottom-caption";
import { GalleryCursor } from "./gallery-cursor";
import { GALLERY_COLLECTIONS, GalleryCollection } from "./gallery-types";
import { FlatGridFallback } from "./flat-grid-fallback";

interface CurvedGalleryProps {
  products: Product[];
  viewMode?: "3d" | "grid";
  onToggleViewMode?: (mode: "3d" | "grid") => void;
}

export function CurvedGallery({
  products,
  viewMode = "3d",
  onToggleViewMode,
}: CurvedGalleryProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  // Inertia & Physics State (Lerp ~0.08)
  const [currentAngle, setCurrentAngle] = useState(0);
  const targetAngleRef = useRef(0);
  const currentAngleRef = useRef(0);
  const animFrameRef = useRef<number | null>(null);

  // Dragging state
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const lastXRef = useRef(0);
  const velocityRef = useRef(0);
  const [isDraggingState, setIsDraggingState] = useState(false);

  // Hover state for cursor & artwork
  const [hoveredProductId, setHoveredProductId] = useState<string | null>(null);

  // Shared-element / fly-to-camera transition state
  const [transitioningProductId, setTransitioningProductId] = useState<string | null>(null);

  // Geometry configuration
  const totalItems = products.length;
  const angularSpacing = (2 * Math.PI) / Math.max(14, totalItems); // angular step in radians
  const [radius, setRadius] = useState(1600);

  // Responsive radius adjustments
  useEffect(() => {
    const updateRadius = () => {
      const width = window.innerWidth;
      if (width < 640) {
        setRadius(1050);
      } else if (width < 1024) {
        setRadius(1350);
      } else {
        setRadius(1650);
      }
    };
    updateRadius();
    window.addEventListener("resize", updateRadius);
    return () => window.removeEventListener("resize", updateRadius);
  }, []);

  // Map each product to its respective curated collection
  const curatedItems = useMemo(() => {
    return products.map((product, idx) => {
      const colIndex = Math.floor((idx / products.length) * GALLERY_COLLECTIONS.length) % GALLERY_COLLECTIONS.length;
      const collection = GALLERY_COLLECTIONS[colIndex];
      return { product, collection, index: idx };
    });
  }, [products]);

  // Active collection calculation based on current angle
  const activeCollectionIndex = useMemo(() => {
    if (totalItems === 0) return 0;
    // Normalize angle to [0, totalItems * angularSpacing]
    const totalCircumferenceAngle = totalItems * angularSpacing;
    let norm = (currentAngle % totalCircumferenceAngle + totalCircumferenceAngle) % totalCircumferenceAngle;
    const itemIndex = Math.round(norm / angularSpacing) % totalItems;
    return Math.floor((itemIndex / totalItems) * GALLERY_COLLECTIONS.length) % GALLERY_COLLECTIONS.length;
  }, [currentAngle, totalItems, angularSpacing]);

  const activeCollection: GalleryCollection =
    GALLERY_COLLECTIONS[activeCollectionIndex] || GALLERY_COLLECTIONS[0];

  // Animation Loop (Lerp ~0.08)
  useEffect(() => {
    const LERP_FACTOR = 0.08;
    const animate = () => {
      const diff = targetAngleRef.current - currentAngleRef.current;
      if (Math.abs(diff) > 0.0001) {
        currentAngleRef.current += diff * LERP_FACTOR;
        setCurrentAngle(currentAngleRef.current);
      }

      // If not dragging, apply slight momentum decay if any velocity remains
      if (!isDraggingRef.current && Math.abs(velocityRef.current) > 0.0001) {
        targetAngleRef.current += velocityRef.current;
        velocityRef.current *= 0.92; // friction
      }

      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // Wheel scrolling handler (smooth sideways gliding along the curve)
  const handleWheel = useCallback(
    (e: WheelEvent) => {
      if (transitioningProductId) return;
      e.preventDefault();
      // Combine horizontal & vertical wheel input
      const delta = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * 0.0018;
      targetAngleRef.current += delta;
      velocityRef.current = delta * 0.4;
    },
    [transitioningProductId]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [handleWheel]);

  // Drag / Touch Handlers
  const handlePointerDown = (e: React.PointerEvent) => {
    if (transitioningProductId) return;
    isDraggingRef.current = true;
    setIsDraggingState(true);
    startXRef.current = e.clientX;
    lastXRef.current = e.clientX;
    velocityRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current || transitioningProductId) return;
    const deltaX = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;

    // Movement sensitivity
    const angleDelta = -(deltaX / radius) * 1.35;
    targetAngleRef.current += angleDelta;
    velocityRef.current = angleDelta * 0.6;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
    setIsDraggingState(false);
  };

  // Click on Artwork: Zoom camera into artwork & fade out the wall
  const handleArtworkClick = (product: Product, index: number) => {
    if (transitioningProductId) return;

    // Align camera directly with this artwork
    const targetItemAngle = index * angularSpacing;
    targetAngleRef.current = targetItemAngle;
    setTransitioningProductId(product.id);

    // After camera fly-in, navigate to the product page
    setTimeout(() => {
      router.push(`/products/${product.slug}`);
    }, 650);
  };

  // If user prefers reduced motion or toggles to flat grid
  if (viewMode === "grid") {
    return <FlatGridFallback products={products} />;
  }

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative w-screen h-screen overflow-hidden select-none bg-[#F2F2F4] text-[#111111] touch-none cursor-grab active:cursor-grabbing"
      style={{
        background: "radial-gradient(ellipse 130% 90% at 50% 38%, #FFFFFF 0%, #F2F2F4 45%, #E6E6EA 85%, #DBDBE2 100%)",
      }}
    >
      {/* 1. Custom Editorial Circle Cursor */}
      <GalleryCursor
        isHoveringProduct={Boolean(hoveredProductId)}
        hoverLabel="VIEW"
        isDragging={isDraggingState}
      />

      {/* 2. Curved Wall Ambient Shadow Vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            "linear-gradient(to right, rgba(0,0,0,0.06) 0%, transparent 15%, transparent 85%, rgba(0,0,0,0.06) 100%), linear-gradient(to bottom, rgba(255,255,255,0.7) 0%, transparent 20%, transparent 75%, rgba(0,0,0,0.08) 100%)",
        }}
      />

      {/* 3. Smooth Grey Floor (#C9C9CE fading to wall with soft horizon blur) */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[42vh] z-0 gallery-floor-gradient"
        style={{
          maskImage: "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 45%, rgba(0,0,0,0) 100%)",
          WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 45%, rgba(0,0,0,0) 100%)",
        }}
      />

      {/* 4. Subtle Horizon Line dividing curved wall and gallery floor */}
      <div
        className="pointer-events-none absolute bottom-[42vh] left-0 right-0 h-[1.5px] z-0 opacity-25"
        style={{
          background: "linear-gradient(to right, transparent, rgba(17,17,17,0.18) 20%, rgba(17,17,17,0.22) 50%, rgba(17,17,17,0.18) 80%, transparent)",
        }}
      />

      {/* 5. 3D Room Scene Container with Perspective */}
      <div
        className="relative w-full h-full perspective-gallery"
        style={{
          perspective: `${radius * 0.9}px`,
        }}
      >
        {/* Curved 3D Wall Object Holding Artworks */}
        <div className="absolute inset-0 flex items-center justify-center preserve-3d">
          {curatedItems.map(({ product, collection, index }) => (
            <GalleryArtworkFrame
              key={product.id}
              product={product}
              collection={collection}
              index={index}
              totalItems={totalItems}
              currentAngle={currentAngle}
              angularSpacing={angularSpacing}
              radius={radius}
              isHovered={hoveredProductId === product.id}
              onHover={(hovered) => setHoveredProductId(hovered ? product.id : null)}
              onClick={() => handleArtworkClick(product, index)}
              isTransitioningToThis={transitioningProductId === product.id}
              isAnyTransitioning={Boolean(transitioningProductId)}
            />
          ))}
        </div>
      </div>

      {/* 6. Centered Bottom Caption for Current Collection */}
      <GalleryBottomCaption
        currentCollection={activeCollection}
        itemCount={totalItems}
        currentIndex={activeCollectionIndex}
      />

      {/* 7. Subtle Gallery Navigation Controls & Instructions */}
      <div className="absolute bottom-4 left-6 z-20 hidden md:flex items-center gap-2 text-[10px] font-gallery-body uppercase tracking-widest text-[#777780] pointer-events-none">
        <span>DRAG OR SCROLL TO GLIDE ALONG CURVE</span>
      </div>

      {/* 8. Room Index Counter Indicator */}
      <div className="absolute bottom-4 right-6 z-20 flex items-center gap-1.5 text-[10px] font-gallery-body uppercase tracking-widest text-[#55555F]">
        <span className="font-bold text-[#111111]">
          {String(activeCollectionIndex + 1).padStart(2, "0")}
        </span>
        <span>/</span>
        <span>{String(GALLERY_COLLECTIONS.length).padStart(2, "0")}</span>
      </div>
    </div>
  );
}
