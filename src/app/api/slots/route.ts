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

  const date = new Date(dateStr);
  date.setHours(0, 0, 0, 0);

  const service = await prisma.services.findUnique({
    where: { id: serviceId },
  });
  if (!service) return NextResponse.json({ slots: [] });

  const dayOfWeek = date.getDay();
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
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  const available = slots.filter((slot) => {
    const slotStart = toMinutes(slot.start);
    const slotEnd = toMinutes(slot.end);

    // Past time check (samo za današnji dan)
    if (isToday) {
      const nowMin = now.getHours() * 60 + now.getMinutes();
      if (slotStart <= nowMin + 30) return false; // bar 30min unapred
    }

    // Blocked slots
    for (const b of blocked) {
      const bStart = toMinutes(b.startTime);
      const bEnd = toMinutes(b.endTime);
      if (slotStart < bEnd && slotEnd > bStart) return false;
    }

    // Postojeće rezervacije
    for (const e of existing) {
      const eStart = toMinutes(e.startTime);
      const eEnd = toMinutes(e.endTime);
      if (slotStart < eEnd && slotEnd > eStart) return false;
    }

    return true;
  });

  return NextResponse.json({ slots: available });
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