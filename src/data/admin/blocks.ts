import { prisma } from "@/lib/prisma";

export async function getBlockedSlots() {
  return prisma.blocked_slots.findMany({
    orderBy: [
      { date: "asc" },
      { startTime: "asc" },
    ],
  });
}

export type BlockedSlot = Awaited<ReturnType<typeof getBlockedSlots>>[number];