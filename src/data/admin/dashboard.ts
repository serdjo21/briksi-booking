import { prisma } from "@/lib/prisma";

/**
 * Statistika za 4 kartice na vrhu dashboard-a.
 */
export async function getDashboardStats() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  
  const weekEnd = new Date(today);
  weekEnd.setDate(today.getDate() + 7);
  
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  
  // Paralelni queries
  const [
    todayBookings,
    weekBookings,
    monthBookings,
    pendingReviews,
    pendingBookings,
  ] = await Promise.all([
    // Danas — sve rezervacije danas (osim CANCELLED)
    prisma.bookings.findMany({
      where: {
        date: today,
        status: { in: ["PENDING", "CONFIRMED", "COMPLETED"] },
      },
      orderBy: { startTime: "asc" },
      select: { startTime: true, endTime: true },
    }),
    
    // Ova sedmica
    prisma.bookings.findMany({
      where: {
        date: { gte: today, lt: weekEnd },
        status: { in: ["PENDING", "CONFIRMED", "COMPLETED"] },
      },
      select: { 
        date: true,
        startTime: true,
        endTime: true,
      },
    }),
    
    // Ovaj mesec — uključuje cijene za prihod
    prisma.bookings.findMany({
      where: {
        date: { gte: monthStart, lte: monthEnd },
        status: { in: ["CONFIRMED", "COMPLETED"] },
      },
      include: {
        services: {
          select: { price: true },
        },
      },
    }),
    
    // Pending recenzije
    prisma.reviews.count({
      where: { approved: false },
    }),
    
    // Pending rezervacije
    prisma.bookings.count({
      where: { status: "PENDING" },
    }),
  ]);
  
  // Computed values
  const todayCount = todayBookings.length;
  const todayFirst = todayBookings[0]?.startTime ?? null;
  const todayLast = todayBookings[todayBookings.length - 1]?.endTime ?? null;
  
  const weekCount = weekBookings.length;
  const weekOccupancy = await calculateWeekOccupancy(today, weekEnd, weekBookings);
  
  const monthCount = monthBookings.length;
  const monthRevenue = monthBookings.reduce(
    (sum, b) => sum + Number(b.services.price), 
    0
  );
  
  return {
    today: {
      count: todayCount,
      first: todayFirst,
      last: todayLast,
    },
    week: {
      count: weekCount,
      occupancy: weekOccupancy,
    },
    month: {
      count: monthCount,
      revenue: monthRevenue,
    },
    pending: {
      reviews: pendingReviews,
      bookings: pendingBookings,
    },
  };
}

/**
 * Izračunava popunjenost u procentima za period.
 * Dijeli zauzete minute sa ukupnim minutama radnog vremena.
 */
async function calculateWeekOccupancy(
  startDate: Date,
  endDate: Date,
  bookings: { date: Date; startTime: string; endTime: string }[]
): Promise<number> {
  const workingHours = await prisma.working_hours.findMany();
  const workingMap = new Map(workingHours.map(wh => [wh.dayOfWeek, wh]));
  
  // Računaj ukupne radne minute u sedmici
  let totalMinutes = 0;
  const current = new Date(startDate);
  
  while (current < endDate) {
    const dayOfWeek = current.getDay();
    const wh = workingMap.get(dayOfWeek);
    
    if (wh && !wh.isClosed) {
      const open = timeToMinutes(wh.openTime);
      const close = timeToMinutes(wh.closeTime);
      totalMinutes += (close - open);
    }
    
    current.setDate(current.getDate() + 1);
  }
  
  if (totalMinutes === 0) return 0;
  
  // Računaj zauzete minute
  let bookedMinutes = 0;
  for (const b of bookings) {
    const start = timeToMinutes(b.startTime);
    const end = timeToMinutes(b.endTime);
    bookedMinutes += (end - start);
  }
  
  return Math.round((bookedMinutes / totalMinutes) * 100);
}

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/**
 * Sledeće 5 rezervacija danas.
 */
export async function getNextBookingsToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const now = new Date();
  const nowTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  
  return prisma.bookings.findMany({
    where: {
      date: today,
      status: { in: ["PENDING", "CONFIRMED"] },
      startTime: { gte: nowTime },
    },
    orderBy: { startTime: "asc" },
    take: 5,
    include: {
      services: {
        select: { name: true, durationMinutes: true },
      },
    },
  });
}

/**
 * Top 3 najtraženije usluge ovog meseca.
 */
export async function getTopServicesThisMonth() {
  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);
  
  const grouped = await prisma.bookings.groupBy({
    by: ["serviceId"],
    _count: { serviceId: true },
    where: {
      date: { gte: monthStart, lte: monthEnd },
      status: { in: ["CONFIRMED", "COMPLETED"] },
    },
    orderBy: { _count: { serviceId: "desc" } },
    take: 3,
  });
  
  if (grouped.length === 0) return [];
  
  const services = await prisma.services.findMany({
    where: {
      id: { in: grouped.map(g => g.serviceId) },
    },
    select: {
      id: true,
      name: true,
    },
  });
  
  const totalCount = grouped.reduce((sum, g) => sum + g._count.serviceId, 0);
  
  return grouped.map(g => {
    const service = services.find(s => s.id === g.serviceId);
    return {
      id: g.serviceId,
      name: service?.name ?? "Nepoznata",
      count: g._count.serviceId,
      percentage: Math.round((g._count.serviceId / totalCount) * 100),
    };
  });
}

export type DashboardStats = Awaited<ReturnType<typeof getDashboardStats>>;
export type NextBooking = Awaited<ReturnType<typeof getNextBookingsToday>>[number];
export type TopService = Awaited<ReturnType<typeof getTopServicesThisMonth>>[number];