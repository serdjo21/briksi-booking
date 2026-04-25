import "server-only";
import { prisma } from "@/lib/prisma";

export async function getActiveHomeSlides() {
  return prisma.home_slides.findMany({
    where: { active: true },
    orderBy: { order: "asc" },
  });
}

export async function getNextBookingForUser(userId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return prisma.bookings.findFirst({
    where: {
      userId,
      date: { gte: today },
      status: { in: ["PENDING", "CONFIRMED"] },
    },
    orderBy: [{ date: "asc" }, { startTime: "asc" }],
    include: {
      services: {
        select: {
          name: true,
          durationMinutes: true,
        },
      },
    },
  });
}

export async function getUserStats(userId: string) {
  const completedCount = await prisma.bookings.count({
    where: {
      userId,
      status: "COMPLETED",
    },
  });

  const ratingAgg = await prisma.reviews.aggregate({
    where: { userId },
    _avg: { rating: true },
  });

  return {
    visits: completedCount,
    avgRating: ratingAgg._avg.rating ?? null,
  };
}

export async function getPopularServices(limit = 5) {
  // Top usluge po broju rezervacija
  const grouped = await prisma.bookings.groupBy({
    by: ["serviceId"],
    _count: { serviceId: true },
    orderBy: { _count: { serviceId: "desc" } },
    take: limit,
  });

  if (!grouped.length) {
    // Fallback — ako nema rezervacija, vrati prvih N aktivnih po order-u
    return prisma.services.findMany({
      where: { active: true },
      orderBy: { order: "asc" },
      take: limit,
    });
  }

  const services = await prisma.services.findMany({
    where: {
      id: { in: grouped.map((g) => g.serviceId) },
      active: true,
    },
  });

  // Sortiraj services prema redosledu iz `grouped`
  const orderMap = new Map(grouped.map((g, i) => [g.serviceId, i]));
  return services.sort(
    (a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999)
  );
}

export async function getAllServices() {
  return prisma.services.findMany({
    where: { active: true },
    orderBy: [{ category: "asc" }, { order: "asc" }],
  });
}

export async function getBestsellerServiceId() {
  const grouped = await prisma.bookings.groupBy({
    by: ["serviceId"],
    _count: { serviceId: true },
    orderBy: { _count: { serviceId: "desc" } },
    take: 1,
  });

  // Pokaži badge samo ako ima bar 3 rezervacije te usluge
  // (inače na praznoj bazi daje lažni "bestseller")
  if (!grouped.length || grouped[0]._count.serviceId < 3) {
    return null;
  }

  return grouped[0].serviceId;
}

export async function getUserBookings(userId: string) {
  const all = await prisma.bookings.findMany({
    where: { userId },
    orderBy: [{ date: "desc" }, { startTime: "desc" }],
    include: {
      services: {
        select: {
          name: true,
          durationMinutes: true,
          price: true,
        },
      },
    },
  });

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const upcoming = all.filter(
    (b) =>
      b.date >= now &&
      (b.status === "PENDING" || b.status === "CONFIRMED")
  );

  const past = all.filter(
    (b) => b.status === "COMPLETED" || (b.date < now && b.status !== "CANCELLED")
  );

  const cancelled = all.filter((b) => b.status === "CANCELLED");

  return { upcoming, past, cancelled };
}

export async function getActiveServices() {
  return prisma.services.findMany({
    where: { active: true },
    orderBy: [{ category: "asc" }, { order: "asc" }],
  });
}

export async function getWorkingHours() {
  return prisma.working_hours.findMany({
    orderBy: { dayOfWeek: "asc" },
  });
}

export async function getBlockedSlotsInRange(startDate: Date, endDate: Date) {
  return prisma.blocked_slots.findMany({
    where: {
      date: { gte: startDate, lte: endDate },
    },
  });
}

export async function getBookingsForDate(date: Date) {
  const start = new Date(Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    0, 0, 0, 0
  ));
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);

  return prisma.bookings.findMany({
    where: {
      date: { gte: start, lt: end },
      status: { in: ["PENDING", "CONFIRMED"] },
    },
    select: {
      startTime: true,
      endTime: true,
    },
  });
}

export async function getTodayWorkingHours() {
  const today = new Date().getDay();
  return prisma.working_hours.findUnique({
    where: { dayOfWeek: today },
  });
}