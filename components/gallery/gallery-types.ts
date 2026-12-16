import { Product } from "@/lib/data/kenya-data";

export interface GalleryCollection {
  id: string;
  index: number;
  name: string;
  tagline: string;
  curatorNote: string;
  paletteAccent: string;
  productIds: string[];
}

export interface GalleryItem {
  product: Product;
  collection: GalleryCollection;
  editionBadge: string;
  paperType: string;
  dimensions: string;
  framing: string;
  accentColor: string;
}

export const GALLERY_COLLECTIONS: GalleryCollection[] = [
  {
    id: "col-1",
    index: 0,
    name: "CONTEMPORARY MONOCHROME",
    tagline: "ARCHIVAL MONOCHROME & GRAPHIC EDITIONS",
    curatorNote: "High-contrast architectural forms, graphite studies, and precision industrial geometry.",
    paletteAccent: "#111111",
    productIds: ["prod-1", "prod-2", "prod-5", "prod-7", "prod-13"],
  },
  {
    id: "col-2",
    index: 1,
    name: "CHROMATIC SERIGRAPHS",
    tagline: "VIBRANT SERIGRAPH & PIGMENT EDITIONS",
    curatorNote: "Saturated emeralds, sun-baked terracotta, and bold primary pigments captured on archival cotton rag.",
    paletteAccent: "#0F6B4F",
    productIds: ["prod-3", "prod-6", "prod-9", "prod-11", "prod-17"],
  },
  {
    id: "col-3",
    index: 2,
    name: "BOTANICAL WEAVES & TEXTILES",
    tagline: "ORGANIC TEXTILES & HERITAGE WEAVES",
    curatorNote: "Artisanal textile studies, East African jacquards, and tactile fiber compositions.",
    paletteAccent: "#E9C9A6",
    productIds: ["prod-4", "prod-8", "prod-10", "prod-14", "prod-18"],
  },
  {
    id: "col-4",
    index: 3,
    name: "SCULPTURAL OBJECTS",
    tagline: "MODERNIST OBJECTS & TACTILE LEATHER",
    curatorNote: "Sculptural saddlery leather, polished teak wood, and monolithic functional art.",
    paletteAccent: "#C85A32",
    productIds: ["prod-12", "prod-15", "prod-16", "prod-19", "prod-20"],
  },
];
