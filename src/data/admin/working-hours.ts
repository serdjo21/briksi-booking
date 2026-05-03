import { prisma } from "@/lib/prisma";

const DAYS_OF_WEEK = [
  { value: 1, label: "Ponedeljak" },
  { value: 2, label: "Utorak" },
  { value: 3, label: "Sreda" },
  { value: 4, label: "Četvrtak" },
  { value: 5, label: "Petak" },
  { value: 6, label: "Subota" },
  { value: 0, label: "Nedelja" },
] as const;

export const DAYS = DAYS_OF_WEEK;

/**
 * Vraća sva radna vremena sortirana po danu (Pon → Ned).
 * Ako neki dan ne postoji u bazi, kreira default (zatvoreno).
 */
export async function getAllWorkingHours() {
  const existing = await prisma.working_hours.findMany();
  
  // Mapuj postojeće po dayOfWeek
  const map = new Map(existing.map(wh => [wh.dayOfWeek, wh]));
  
  // Vrati sve dane u redu (Pon prvi, Ned poslednji)
  return DAYS_OF_WEEK.map(({ value, label }) => {
    const wh = map.get(value);
    return {
      dayOfWeek: value,
      label,
      openTime: wh?.openTime ?? "09:00",
      closeTime: wh?.closeTime ?? "20:00",
      isClosed: wh?.isClosed ?? (value === 0), // Nedelja default zatvoreno
      exists: !!wh,
    };
  });
}

/**
 * Provjerava da li postoje rezervacije van novih radnih sati.
 */
export async function getConflictingBookings(
  dayOfWeek: number,
  newOpenTime: string,
  newCloseTime: string,
  willBeClosed: boolean
) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Vuci sve buduće aktivne rezervacije za taj dan u sedmici
  const allFutureBookings = await prisma.bookings.findMany({
    where: {
      date: { gte: today },
      status: { in: ["PENDING", "CONFIRMED"] },
    },
    select: {
      id: true,
      date: true,
      startTime: true,
      endTime: true,
      firstName: true,
      lastName: true,
    },
  });
  
  // Filter samo one koji su tog dana u sedmici
  const sameDayBookings = allFutureBookings.filter(b => {
    const d = new Date(b.date);
    return d.getDay() === dayOfWeek;
  });
  
  if (willBeClosed) {
    // Sve rezervacije tog dana su konflikt
    return sameDayBookings;
  }
  
  // Provjeri da li su unutar novog opsega
  return sameDayBookings.filter(b => {
    return b.startTime < newOpenTime || b.endTime > newCloseTime;
  });
}

export type WorkingDay = Awaited<ReturnType<typeof getAllWorkingHours>>[number];