import { getAllGalleryImages } from "@/data/admin/gallery";
import { GalleryListClient } from "./GalleryListClient";

export const dynamic = "force-dynamic";

export default async function GalerijaPage() {
  const images = await getAllGalleryImages();
  
  return <GalleryListClient initialImages={images} />;
}