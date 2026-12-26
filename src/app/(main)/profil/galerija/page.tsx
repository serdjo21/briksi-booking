import Link from "next/link";
import Image from "next/image";
import { ChevronLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function getGalleryImages() {
  return prisma.gallery.findMany({
    orderBy: { order: "asc" },
  });
}

export default async function GalerijaPage() {
  const images = await getGalleryImages();

  return (
    <div className="pb-8">
      {/* Header */}
      <div className="px-6 pt-12 mb-8">
        <Link
          href="/profil"
          className="inline-flex items-center gap-1 text-[0.62rem] uppercase tracking-[0.2em] text-ink-dim font-semibold mb-3 hover:text-ink transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Profil
        </Link>
        <h1 className="font-display text-5xl font-normal tracking-tight text-ink leading-none">
          Galerija
        </h1>
        <p className="text-sm text-ink-muted mt-3">
          Pogledajte radove iz našeg salona.
        </p>
      </div>

      {/* Grid */}
      {images.length === 0 ? (
        <div className="px-6">
          <p className="text-sm text-ink-muted py-8 text-center">
            Galerija je trenutno prazna.
          </p>
        </div>
      ) : (
        <div className="px-6 grid grid-cols-2 gap-2">
          {images.map((img) => (
            <div
              key={img.id}
              className="relative aspect-square overflow-hidden bg-surface"
            >
              <Image
                src={img.imageUrl}
                alt={img.alt}
                fill
                sizes="(max-width: 640px) 50vw, 33vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}