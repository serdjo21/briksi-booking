"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";
import { randomUUID } from "crypto";

export type BlockSlotInput = {
  date: string;       // "YYYY-MM-DD"
  startTime: string;  // "HH:mm"
  endTime: string;    // "HH:mm"
  reason?: string;
};

export type BlockRangeInput = {
  startDate: string;  // "YYYY-MM-DD"
  endDate: string;    // "YYYY-MM-DD"
  reason?: string;
};

/**
 * Blokira jedno vrijeme u jednom danu.
 * Npr. "2026-05-05 13:00 do 14:00 — pauza za ručak"
 */
export async function blockSlot(input: BlockSlotInput) {
  await requireAdmin();
  
  if (!input.date || !input.startTime || !input.endTime) {
    return { error: "Datum i vrijeme su obavezni" };
  }
  
  if (input.startTime >= input.endTime) {
    return { error: "Vrijeme završetka mora biti posle vremena početka" };
  }
  
  try {
    await prisma.blocked_slots.create({
      data: {
        id: randomUUID(),
        date: new Date(input.date),
        startTime: input.startTime,
        endTime: input.endTime,
        reason: input.reason?.trim() || null,
      },
    });
    
    revalidatePath("/admin/blokirana-vremena");
    revalidatePath("/admin/rezervacije");
    
    return { success: true };
  } catch (error) {
    console.error("Greška pri blokiranju:", error);
    return { error: "Nije moguće blokirati vrijeme" };
  }
}

/**
 * Blokira period (više dana, cijeli dan).
 * Npr. "Odmor od 15.07 do 22.07"
 */
export async function blockRange(input: BlockRangeInput) {
  await requireAdmin();
  
  if (!input.startDate || !input.endDate) {
    return { error: "Datumi su obavezni" };
  }
  
  if (input.startDate > input.endDate) {
    return { error: "Datum kraja mora biti posle datuma početka" };
  }
  
  try {
    const start = new Date(input.startDate);
    const end = new Date(input.endDate);
    const reason = input.reason?.trim() || null;
    
    // Generiše blocked_slot za svaki dan u periodu (cijeli dan = 00:00 do 23:59)
    const blocks = [];
    const current = new Date(start);
    
    while (current <= end) {
      blocks.push({
        id: randomUUID(),
        date: new Date(current),
        startTime: "00:00",
        endTime: "23:59",
        reason,
      });
      current.setDate(current.getDate() + 1);
    }
    
    await prisma.blocked_slots.createMany({
      data: blocks,
    });
    
    revalidatePath("/admin/blokirana-vremena");
    revalidatePath("/admin/rezervacije");
    
    return { success: true, count: blocks.length };
  } catch (error) {
    console.error("Greška pri blokiranju perioda:", error);
    return { error: "Nije moguće blokirati period" };
  }
}

/**
 * Briše blokirano vrijeme.
 */
export async function deleteBlock(blockId: string) {
  await requireAdmin();
  
  try {
    await prisma.blocked_slots.delete({
      where: { id: blockId },
    });
    
    revalidatePath("/admin/blokirana-vremena");
    revalidatePath("/admin/rezervacije");
    
    return { success: true };
  } catch (error) {
    console.error("Greška pri brisanju:", error);
    return { error: "Nije moguće obrisati blok" };
  }
}