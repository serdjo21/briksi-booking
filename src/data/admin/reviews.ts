import { prisma } from "@/lib/prisma";

export async function getAllReviews() {
  const reviews = await prisma.reviews.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      users: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
        },
      },
      bookings: {
        select: {
          firstName: true,
          lastName: true,
          date: true,
          services: {
            select: { name: true },
          },
        },
      },
    },
  });
  
  return reviews;
}

export async function getPendingReviewsCount() {
  return prisma.reviews.count({
    where: { approved: false },
  });
}

export type ReviewWithRelations = Awaited<ReturnType<typeof getAllReviews>>[number];