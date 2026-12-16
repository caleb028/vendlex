"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { MOCK_PRODUCTS, MOCK_BUSINESSES, Product } from "@/lib/data/kenya-data";
import { formatKSh } from "@/lib/utils";
import { useCart } from "@/lib/store/cart-store";
import { useWishlist } from "@/lib/store/wishlist-store";
import { RoomViewModal } from "@/components/gallery/room-view-modal";
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Minus,
  Maximize2,
  Check,
  ShieldCheck,
  Truck,
  RotateCcw,
  Heart,
  Share2,
} from "lucide-react";

const PAPER_OPTIONS = [
  { id: "hahnemuhle", label: "Hahnemühle Photo Rag (308gsm)", note: "Ultra-matte smooth archival cotton" },
  { id: "somerset", label: "Somerset Velvet (310gsm)", note: "Tactile textured etching surface" },
  { id: "washi", label: "Japanese Mulberry Washi (110gsm)", note: "Translucent handcrafted deckled edge" },
];

const SIZE_OPTIONS = [
  { id: "a3", label: "A3", detail: "297 × 420 mm" },
  { id: "a2", label: "A2", detail: "420 × 594 mm" },
  { id: "a1", label: "A1", detail: "594 × 841 mm" },
];

const FRAME_OPTIONS = [
  { id: "unframed", label: "Unframed" },
  { id: "black-oak", label: "Solid Black Oak" },
  { id: "natural-ash", label: "Natural Ash" },
  { id: "white-matte", label: "White Matte" },
];

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();

  const initialProduct = MOCK_PRODUCTS.find(
    (p) => p.slug === resolvedParams.slug || p.id === resolvedParams.slug
  );
  const [liveProduct, setLiveProduct] = useState<Product | null>(initialProduct || null);
  const [loadingProduct, setLoadingProduct] = useState(!initialProduct);

  // Gallery Options State
  const [selectedPaper, setSelectedPaper] = useState(PAPER_OPTIONS[0].label);
  const [selectedSize, setSelectedSize] = useState(SIZE_OPTIONS[1].label);
  const [selectedFrame, setSelectedFrame] = useState(FRAME_OPTIONS[1].label);
  const [quantity, setQuantity] = useState(1);
  const [selectedImg, setSelectedImg] = useState(0);

  // Accordion Toggles
  const [openAccordion, setOpenAccordion] = useState<string | null>("delivery");

  // Room View Modal
  const [isRoomViewOpen, setIsRoomViewOpen] = useState(false);

  // Cart & Feedback
  const [addedToast, setAddedToast] = useState(false);
  const { addToCart, setIsCartOpen } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  useEffect(() => {
    let active = true;
    fetch(`/api/products/${encodeURIComponent(resolvedParams.slug)}`)
      .then((res) => res.json())
      .then((data) => {
        if (active && data.success && data.product) {
          setLiveProduct(data.product);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingProduct(false);
      });
    return () => {
      active = false;
    };
  }, [resolvedParams.slug]);

  const product = liveProduct;

  if (loadingProduct && !product) {
    return (
      <div className="min-h-screen bg-[#F2F2F4] flex flex-col items-center justify-center space-y-4 pt-20">
        <div className="w-8 h-8 border-2 border-[#111111] border-t-transparent rounded-full animate-spin" />
        <p className="font-gallery-body text-xs tracking-widest uppercase text-[#777780]">
          RETRIEVING ARCHIVAL WORK...
        </p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#F2F2F4] flex flex-col items-center justify-center px-4 text-center space-y-4 pt-20">
        <h1 className="font-gallery-heading text-3xl uppercase tracking-tight text-[#111111]">
          WORK NOT FOUND
        </h1>
        <p className="font-gallery-body text-xs text-[#55555F] max-w-sm">
          The requested archival piece is either archived or unavailable in the catalogue.
        </p>
        <Link
          href="/"
          className="inline-block bg-[#111111] text-white px-6 py-3 font-gallery-heading text-xs tracking-widest uppercase"
        >
          RETURN TO 3D GALLERY
        </Link>
      </div>
    );
  }

  const related = MOCK_PRODUCTS.filter(
    (p) => p.id !== product.id && p.category === product.category
  ).slice(0, 6);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setAddedToast(true);
    setIsCartOpen(true);
    setTimeout(() => setAddedToast(false), 2500);
  };

  const toggleAccordion = (id: string) => {
    setOpenAccordion((prev) => (prev === id ? null : id));
  };

  // Stagger animation configuration (60-80ms stagger)
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.07,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const },
    },
  };

  return (
    <div className="min-h-screen bg-[#F2F2F4] text-[#111111] pt-20 sm:pt-28 pb-24">
      {/* Editorial Breadcrumbs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 mb-8 sm:mb-10">
        <div className="flex items-center gap-2 text-[10px] sm:text-[11px] font-gallery-body uppercase tracking-[0.2em] text-[#777780]">
          <Link href="/" className="hover:text-[#111111] transition-colors">
            GALLERY ROOM
          </Link>
          <span>/</span>
          <Link href="/marketplace" className="hover:text-[#111111] transition-colors">
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-[#111111] font-semibold truncate max-w-xs">
            {product.title}
          </span>
        </div>
      </div>

      {/* Main Two-Column Editorial Display */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        {/* ============================================================ */}
        {/* LEFT COLUMN: Large Product Image on Soft Grey + "View in room" */}
        {/* ============================================================ */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] as const }}
          className="lg:col-span-7 flex flex-col items-center"
        >
          {/* Framed Image Display Area on Soft Grey Background (#E6E6EA) */}
          <div className="w-full bg-[#E6E6EA] border border-[#DCDCE2] p-6 sm:p-12 flex flex-col items-center justify-center relative shadow-sm">
            {/* Museum Mat & Artwork Frame */}
            <div
              className={`relative bg-[#FAF9F6] border-[6px] transition-all duration-300 shadow-2xl ${
                selectedFrame === "Solid Black Oak"
                  ? "border-[#141416]"
                  : selectedFrame === "Natural Ash"
                  ? "border-[#C8B29B]"
                  : selectedFrame === "White Matte"
                  ? "border-[#FFFFFF]"
                  : "border-transparent shadow-none"
              }`}
              style={{
                width: "clamp(260px, 85%, 520px)",
              }}
            >
              {/* Inner Mat Inset */}
              <div className="p-3 sm:p-5 bg-white border border-[#DFDFE4]">
                <div className="relative w-full aspect-[4/5] overflow-hidden bg-[#ECECF0]">
                  <Image
                    src={product.images[selectedImg] || product.images[0] || "/placeholder.png"}
                    alt={product.title}
                    fill
                    sizes="(max-width: 1024px) 90vw, 550px"
                    className="object-cover transition-transform duration-700 hover:scale-105"
                    priority
                  />

                  {/* Museum Sheen */}
                  <div
                    className="absolute inset-0 pointer-events-none opacity-25"
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(255,255,255,0.4) 0%, transparent 60%)",
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Thumbnail Selectors if multiple images exist */}
            {product.images.length > 1 && (
              <div className="flex gap-2.5 mt-8 overflow-x-auto max-w-full pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImg(idx)}
                    className={`relative w-14 h-16 bg-[#FAF9F6] border transition-all p-1 ${
                      selectedImg === idx
                        ? "border-[#111111] ring-1 ring-[#111111]"
                        : "border-[#D6D6DD] opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.title} view ${idx + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* "View in room" Button below image */}
          <div className="w-full mt-4 flex items-center justify-between">
            <button
              onClick={() => setIsRoomViewOpen(true)}
              className="group inline-flex items-center gap-2 text-[11px] font-gallery-heading uppercase tracking-widest font-bold text-[#111111] border border-[#111111] px-5 py-2.5 hover:bg-[#111111] hover:text-white transition-all shadow-sm"
            >
              <Maximize2 className="w-3.5 h-3.5 transition-transform group-hover:scale-110" />
              <span>VIEW IN ROOM</span>
            </button>

            {/* Wishlist toggle */}
            <button
              onClick={() => toggleWishlist(product)}
              className="inline-flex items-center gap-1.5 text-[11px] font-gallery-body uppercase tracking-wider text-[#55555F] hover:text-[#111111] transition-colors"
            >
              <Heart
                className={`w-4 h-4 ${
                  isInWishlist(product.id) ? "fill-[#111111] text-[#111111]" : ""
                }`}
              />
              <span>{isInWishlist(product.id) ? "SAVED" : "SAVE TO ARCHIVE"}</span>
            </button>
          </div>
        </motion.div>

        {/* ============================================================ */}
        {/* RIGHT COLUMN: Editorial Details in Strict Specified Order     */}
        {/* ============================================================ */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="lg:col-span-5 flex flex-col space-y-6"
        >
          {/* 1. Product Title (bold condensed grotesque, uppercase) */}
          <motion.div variants={itemVariants} className="space-y-1">
            <span className="text-[10px] font-gallery-body uppercase tracking-[0.25em] text-[#777780]">
              {product.businessName || "VENDLEX STUDIO EDITIONS"}
            </span>
            <h1 className="font-gallery-heading text-3xl sm:text-4xl lg:text-5xl text-[#111111] uppercase tracking-tight font-extrabold leading-[0.95]">
              {product.title}
            </h1>
          </motion.div>

          {/* 2. Price in Bold */}
          <motion.div variants={itemVariants} className="flex items-baseline gap-3">
            <span className="font-gallery-heading text-2xl sm:text-3xl font-extrabold text-[#111111]">
              {formatKSh(product.price)}
            </span>
            {product.originalPrice && (
              <span className="font-gallery-body text-xs text-[#888890] line-through">
                {formatKSh(product.originalPrice)}
              </span>
            )}
          </motion.div>

          {/* 3. Badge such as "Limited Edition of 25" */}
          <motion.div variants={itemVariants}>
            <span className="inline-block px-3 py-1 bg-[#111111] text-white font-gallery-heading text-[10px] tracking-widest uppercase font-bold">
              LIMITED EDITION OF 25 &bull; ARCHIVAL CERTIFIED
            </span>
          </motion.div>

          {/* 4. Option Groups as outlined pill buttons (paper type, size, frame) */}
          <motion.div variants={itemVariants} className="space-y-5 pt-2 border-t border-[#DFDFE5]">
            {/* 4a. Paper Type */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-gallery-body uppercase tracking-wider text-[#55555F]">
                <span>PAPER TYPE:</span>
                <span className="font-bold text-[#111111]">{selectedPaper}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {PAPER_OPTIONS.map((paper) => {
                  const isSelected = selectedPaper === paper.label;
                  return (
                    <button
                      key={paper.id}
                      onClick={() => setSelectedPaper(paper.label)}
                      className={`px-3.5 py-2 text-[11px] font-gallery-body transition-all border rounded-full ${
                        isSelected
                          ? "border-[#111111] ring-1 ring-[#111111] text-[#111111] font-semibold bg-white"
                          : "border-[#D6D6DD] text-[#55555F] hover:border-[#111111] bg-transparent"
                      }`}
                    >
                      {paper.label.split("(")[0].trim()}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4b. Size */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-gallery-body uppercase tracking-wider text-[#55555F]">
                <span>SIZE:</span>
                <span className="font-bold text-[#111111]">{selectedSize}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {SIZE_OPTIONS.map((size) => {
                  const isSelected = selectedSize === size.label;
                  return (
                    <button
                      key={size.id}
                      onClick={() => setSelectedSize(size.label)}
                      className={`px-4 py-2 text-[11px] font-gallery-body transition-all border rounded-full ${
                        isSelected
                          ? "border-[#111111] ring-1 ring-[#111111] text-[#111111] font-semibold bg-white"
                          : "border-[#D6D6DD] text-[#55555F] hover:border-[#111111] bg-transparent"
                      }`}
                    >
                      <span className="font-bold mr-1">{size.label}</span>
                      <span className="text-[10px] text-[#777780]">({size.detail})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4c. Frame */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-gallery-body uppercase tracking-wider text-[#55555F]">
                <span>FRAME:</span>
                <span className="font-bold text-[#111111]">{selectedFrame}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {FRAME_OPTIONS.map((frame) => {
                  const isSelected = selectedFrame === frame.label;
                  return (
                    <button
                      key={frame.id}
                      onClick={() => setSelectedFrame(frame.label)}
                      className={`px-3.5 py-2 text-[11px] font-gallery-body transition-all border rounded-full ${
                        isSelected
                          ? "border-[#111111] ring-1 ring-[#111111] text-[#111111] font-semibold bg-white"
                          : "border-[#D6D6DD] text-[#55555F] hover:border-[#111111] bg-transparent"
                      }`}
                    >
                      {frame.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* 5. Quantity Stepper */}
          <motion.div variants={itemVariants} className="pt-2">
            <span className="block text-[11px] font-gallery-body uppercase tracking-wider text-[#55555F] mb-2">
              QUANTITY:
            </span>
            <div className="inline-flex items-center border border-[#111111] bg-white">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-10 h-10 flex items-center justify-center hover:bg-[#F2F2F4] transition-colors"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5 text-[#111111]" />
              </button>
              <span className="w-12 text-center font-gallery-heading text-sm font-bold text-[#111111]">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                className="w-10 h-10 flex items-center justify-center hover:bg-[#F2F2F4] transition-colors"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5 text-[#111111]" />
              </button>
            </div>
          </motion.div>

          {/* 6. Full-Width Black "ADD TO BAG" Button */}
          <motion.div variants={itemVariants} className="pt-2">
            <button
              onClick={handleAddToCart}
              className="w-full bg-[#111111] hover:bg-black text-white py-4 sm:py-4.5 rounded-none font-gallery-heading text-sm tracking-widest uppercase font-extrabold transition-all transform active:scale-[0.99] shadow-md flex items-center justify-center gap-2"
            >
              <span>ADD TO BAG</span>
              <span>&bull;</span>
              <span>{formatKSh(product.price * quantity)}</span>
            </button>

            {addedToast && (
              <div className="mt-2 text-center text-xs font-gallery-body text-emerald-700 font-semibold animate-in fade-in">
                ✓ Added to your archival bag.
              </div>
            )}
          </motion.div>

          {/* 7. Collapsible Accordions for Size Guide, Delivery Info, and Returns Policy */}
          <motion.div variants={itemVariants} className="pt-4 border-t border-[#DFDFE5] divide-y divide-[#DFDFE5]">
            {/* 7a. Size Guide Accordion */}
            <div className="py-3">
              <button
                onClick={() => toggleAccordion("size-guide")}
                className="w-full flex items-center justify-between text-left font-gallery-heading text-xs tracking-wider uppercase font-bold text-[#111111]"
              >
                <span>SIZE GUIDE & SPECIFICATIONS</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#55555F] transition-transform duration-200 ${
                    openAccordion === "size-guide" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openAccordion === "size-guide" && (
                <div className="pt-3 pb-1 text-xs font-gallery-body text-[#55555F] leading-relaxed space-y-2">
                  <p>
                    All prints include a generous 35mm archival white border surrounding the image to facilitate bespoke matting and museum framing.
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-[11px]">
                    <li><strong>A3:</strong> 297 × 420 mm (11.7 × 16.5 in) &bull; Ideal for intimate studio walls</li>
                    <li><strong>A2:</strong> 420 × 594 mm (16.5 × 23.4 in) &bull; Balanced statement format</li>
                    <li><strong>A1:</strong> 594 × 841 mm (23.4 × 33.1 in) &bull; Gallery centerpiece</li>
                  </ul>
                </div>
              )}
            </div>

            {/* 7b. Delivery Info Accordion */}
            <div className="py-3">
              <button
                onClick={() => toggleAccordion("delivery")}
                className="w-full flex items-center justify-between text-left font-gallery-heading text-xs tracking-wider uppercase font-bold text-[#111111]"
              >
                <span>DELIVERY & PACKAGING</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#55555F] transition-transform duration-200 ${
                    openAccordion === "delivery" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openAccordion === "delivery" && (
                <div className="pt-3 pb-1 text-xs font-gallery-body text-[#55555F] leading-relaxed space-y-2">
                  <p>
                    Orders are processed with direct <strong>Safaricom Lipa na M-Pesa escrow protection</strong>. Framed works ship in custom reinforced wooden crates with corner guards; unframed prints ship flat in rigid museum portfolios or heavy-gauge tubes.
                  </p>
                  <div className="text-[11px] text-[#777780]">
                    &bull; Nairobi Metropolitan: 24–48 hours &bull; All 47 Counties Nationwide: 2–4 business days via verified courier dispatch.
                  </div>
                </div>
              )}
            </div>

            {/* 7c. Returns Policy Accordion */}
            <div className="py-3">
              <button
                onClick={() => toggleAccordion("returns")}
                className="w-full flex items-center justify-between text-left font-gallery-heading text-xs tracking-wider uppercase font-bold text-[#111111]"
              >
                <span>RETURNS & ARCHIVAL GUARANTEE</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#55555F] transition-transform duration-200 ${
                    openAccordion === "returns" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openAccordion === "returns" && (
                <div className="pt-3 pb-1 text-xs font-gallery-body text-[#55555F] leading-relaxed space-y-2">
                  <p>
                    Each work is issued with a cryptographically verifiable <strong>Certificate of Authenticity</strong>. We provide a 14-day satisfaction return window. If your work arrives with transit damage, we provide an immediate replacement reprint or full refund.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* ============================================================ */}
      {/* "GET THE COLLECTION" Carousel Section                        */}
      {/* ============================================================ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 mt-20 sm:mt-28 pt-12 border-t border-[#DFDFE5]">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-[10px] font-gallery-body uppercase tracking-[0.2em] text-[#777780]">
              CURATED COMPANION WORKS
            </span>
            <h2 className="font-gallery-heading text-2xl sm:text-3xl text-[#111111] uppercase tracking-tight font-extrabold mt-1">
              GET THE COLLECTION
            </h2>
          </div>
          <Link
            href="/marketplace"
            className="text-[11px] font-gallery-heading uppercase tracking-widest text-[#111111] font-bold underline hover:opacity-60 transition-opacity"
          >
            VIEW FULL ARCHIVE &rarr;
          </Link>
        </div>

        {/* Horizontal Carousel */}
        <div className="flex gap-6 overflow-x-auto pb-4 no-scrollbar">
          {related.map((item) => (
            <Link
              key={item.id}
              href={`/products/${item.slug}`}
              className="group shrink-0 w-60 sm:w-64 bg-[#FAF9F6] border border-[#E6E6EA] p-3 transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
            >
              <div className="relative w-full aspect-[4/5] bg-[#ECECF0] overflow-hidden border border-[#DFDFE4]">
                <Image
                  src={item.images[0] || "/placeholder.png"}
                  alt={item.title}
                  fill
                  sizes="260px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              <div className="mt-3 pt-2 border-t border-[#EAEAEF] space-y-0.5">
                <h4 className="font-gallery-heading text-xs text-[#111111] uppercase tracking-tight font-bold truncate">
                  {item.title}
                </h4>
                <div className="flex items-center justify-between text-[11px] font-gallery-body text-[#55555F]">
                  <span className="font-bold text-[#111111]">{formatKSh(item.price)}</span>
                  <span className="text-[10px] text-[#777780] uppercase tracking-wider">Ed. 25</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Interactive "View in Room" Scale Simulator Modal */}
      <RoomViewModal
        isOpen={isRoomViewOpen}
        onClose={() => setIsRoomViewOpen(false)}
        product={product}
        selectedSize={selectedSize}
        selectedFrame={selectedFrame}
      />
    </div>
  );
}
