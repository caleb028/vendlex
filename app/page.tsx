"use client";

import React, { useState, useEffect } from "react";
import { CurvedGallery } from "@/components/gallery/curved-gallery";
import { MOCK_PRODUCTS, Product } from "@/lib/data/kenya-data";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [viewMode, setViewMode] = useState<"3d" | "grid">("3d");

  // Fetch live products if available, with graceful fallback to curated catalogue
  useEffect(() => {
    let isMounted = true;
    fetch("/api/products?limit=24")
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data.success && Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
        }
      })
      .catch(() => {
        // Fallback to MOCK_PRODUCTS is already set
      });

    // Check prefers-reduced-motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setViewMode("grid");
    }

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="relative w-full min-h-screen overflow-hidden bg-[#F2F2F4]">
      {/* Immersive Curved 3D Gallery Room */}
      <CurvedGallery
        products={products}
        viewMode={viewMode}
        onToggleViewMode={setViewMode}
      />
    </div>
  );
}
