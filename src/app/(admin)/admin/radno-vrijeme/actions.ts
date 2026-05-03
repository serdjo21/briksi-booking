"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";
import { randomUUID } from "crypto";
import { getConflictingBookings } from "@/data/admin/working-hours";

export type UpdateDayInput = {
  dayOfWeek: number;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
};

/**
 * Update radnog vremena za jedan dan. Auto-save iz UI.
 * Kreira red ako ne postoji, update-uje ako postoji.
 */
export async function updateWorkingDay(input: UpdateDayInput) {
  await requireAdmin();
  
  // Validacija
  if (input.dayOfWeek < 0 || input.dayOfWeek > 6) {
    return { error: "Nevažeći dan" };
  }
  
  if (!input.isClosed) {
    if (!input.openTime || !input.closeTime) {
      return { error: "Vremena su obavezna" };
    }
    if (input.openTime >= input.closeTime) {
      return { error: "Vrijeme zatvaranja mora biti posle otvaranja" };
    }
  }
  
  try {
    // Provjeri konflikte
    const conflicts = await getConflictingBookings(
      input.dayOfWeek,
      input.openTime,
      input.closeTime,
      input.isClosed
    );
    
    // Upsert (kreiraj ili update)
    const existing = await prisma.working_hours.findUnique({
      where: { dayOfWeek: input.dayOfWeek },
    });
    
    if (existing) {
      await prisma.working_hours.update({
        where: { dayOfWeek: input.dayOfWeek },
        data: {
          openTime: input.openTime,
          closeTime: input.closeTime,
          isClosed: input.isClosed,
          updatedAt: new Date(),
        },
      });
    } else {
      await prisma.working_hours.create({
        data: {
          id: randomUUID(),
          dayOfWeek: input.dayOfWeek,
          openTime: input.openTime,
          closeTime: input.closeTime,
          isClosed: input.isClosed,
          updatedAt: new Date(),
        },
      });
    }
    
    revalidatePath("/admin/radno-vrijeme");
    revalidatePath("/zakazi");
    revalidatePath("/");
    
    return { 
      success: true,
      conflicts: conflicts.map(c => ({
        id: c.id,
        date: c.date.toISOString(),
        startTime: c.startTime,
        endTime: c.endTime,
        clientName: `${c.firstName} ${c.lastName}`,
      })),
    };
  } catch (error) {
    console.error("Greška pri update-u:", error);
    return { error: "Nije moguće sačuvati" };
  }
}