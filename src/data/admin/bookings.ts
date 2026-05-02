import { prisma } from "@/lib/prisma";
import type { BookingStatus } from "@/generated/prisma/client";

export type BookingFilters = {
  status?: BookingStatus | "ALL";
  dateRange?: "today" | "week" | "month" | "all" | "past";
  search?: string;
};

/**
 * Vraća sve rezervacije sa join-om na services i users.
 * Sortira po datumu i vremenu, najnovije prvo.
 */
export async function getBookings(filters: BookingFilters = {}) {
  const where: Record<string, unknown> = {};
  
  // Status filter
  if (filters.status && filters.status !== "ALL") {
    where.status = filters.status;
  }
  
  // Date range filter
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  if (filters.dateRange === "today") {
    where.date = today;
  } else if (filters.dateRange === "week") {
    const weekEnd = new Date(today);
    weekEnd.setDate(today.getDate() + 7);
    where.date = { gte: today, lte: weekEnd };
  } else if (filters.dateRange === "month") {
    const monthEnd = new Date(today);
    monthEnd.setDate(today.getDate() + 30);
    where.date = { gte: today, lte: monthEnd };
  } else if (filters.dateRange === "past") {
    where.date = { lt: today };
  }
  // "all" → nema filtera
  
  // Search po imenu, prezimenu, telefonu, email-u
  if (filters.search && filters.search.trim()) {
    const q = filters.search.trim();
    where.OR = [
      { firstName: { contains: q, mode: "insensitive" } },
      { lastName: { contains: q, mode: "insensitive" } },
      { phone: { contains: q } },
      { email: { contains: q, mode: "insensitive" } },
    ];
  }
  
  const bookings = await prisma.bookings.findMany({
    where,
    include: {
      services: {
        select: { id: true, name: true, price: true, durationMinutes: true },
      },
      users: {
        select: { id: true, email: true },
      },
    },
    orderBy: [
  { date: "asc" },
  { startTime: "asc" },
],
  });
  
  // Konvertuj Decimal u broj jer ne ide kroz Server → Client serijalizaciju
  return bookings.map(b => ({
    ...b,
    services: {
      ...b.services,
      price: Number(b.services.price),
    },
  }));
}

export async function getBookingsCount() {
  return prisma.bookings.count();
}

export type BookingWithRelations = Awaited<ReturnType<typeof getBookings>>[number];

export async function getBlockedSlots() {
  return prisma.blocked_slots.findMany({
    orderBy: [
      { date: "asc" },
      { startTime: "asc" },
    ],
  });
}

export type BlockedSlot = Awaited<ReturnType<typeof getBlockedSlots>>[number];