import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getBlockedSlotsInRange, getBookingsForDate } from "@/data/db";

const SLOT_INTERVAL_MIN = 15;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dateStr = searchParams.get("date");
  const serviceId = searchParams.get("serviceId");

  if (!dateStr || !serviceId) {
    return NextResponse.json({ slots: [] });
  }

  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));

  const service = await prisma.services.findUnique({
    where: { id: serviceId },
  });
  if (!service) return NextResponse.json({ slots: [] });

  const dayOfWeek = date.getUTCDay();
  const wh = await prisma.working_hours.findUnique({ where: { dayOfWeek } });
  if (!wh || wh.isClosed) return NextResponse.json({ slots: [] });

  const blocked = await getBlockedSlotsInRange(date, date);
  const existing = await getBookingsForDate(date);

  const slots = generateSlots(
    wh.openTime,
    wh.closeTime,
    service.durationMinutes,
    SLOT_INTERVAL_MIN
  );

  const now = new Date();
  const isToday =
    date.getUTCFullYear() === now.getFullYear() &&
    date.getUTCMonth() === now.getMonth() &&
    date.getUTCDate() === now.getDate();

  const slotsWithStatus = slots.map((slot) => {
    const slotStart = toMinutes(slot.start);
    const slotEnd = toMinutes(slot.end);

    // Past time check (samo za današnji dan)
    if (isToday) {
      const nowMin = now.getHours() * 60 + now.getMinutes();
      if (slotStart <= nowMin + 30) {
        return { ...slot, available: false, reason: "past" as const };
      }
    }

    // Blocked slots (npr. pauza, godišnji odmor)
    for (const b of blocked) {
      const bStart = toMinutes(b.startTime);
      const bEnd = toMinutes(b.endTime);
      if (slotStart < bEnd && slotEnd > bStart) {
        return { ...slot, available: false, reason: "blocked" as const };
      }
    }

    // Postojeće rezervacije
    for (const e of existing) {
      const eStart = toMinutes(e.startTime);
      const eEnd = toMinutes(e.endTime);
      if (slotStart < eEnd && slotEnd > eStart) {
        return { ...slot, available: false, reason: "booked" as const };
      }
    }

    return { ...slot, available: true, reason: null };
  });

  return NextResponse.json({ slots: slotsWithStatus });
}

function generateSlots(
  openTime: string,
  closeTime: string,
  durationMin: number,
  intervalMin: number
) {
  const open = toMinutes(openTime);
  const close = toMinutes(closeTime);
  const slots: { start: string; end: string }[] = [];

  for (let t = open; t + durationMin <= close; t += intervalMin) {
    slots.push({
      start: fromMinutes(t),
      end: fromMinutes(t + durationMin),
    });
  }
  return slots;
}

function toMinutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function fromMinutes(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}