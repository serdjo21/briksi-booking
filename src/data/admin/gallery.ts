import { prisma } from "@/lib/prisma";

export async function getAllGalleryImages() {
  return prisma.gallery.findMany({
    orderBy: { order: "asc" },
  });
}

export async function getGalleryImageById(id: string) {
  return prisma.gallery.findUnique({
    where: { id },
  });
}

export type GalleryImage = Awaited<ReturnType<typeof getAllGalleryImages>>[number];