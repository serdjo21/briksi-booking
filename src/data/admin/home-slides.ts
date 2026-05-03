import { prisma } from "@/lib/prisma";

export async function getAllHomeSlides() {
  return prisma.home_slides.findMany({
    orderBy: { order: "asc" },
  });
}

export type HomeSlide = Awaited<ReturnType<typeof getAllHomeSlides>>[number];