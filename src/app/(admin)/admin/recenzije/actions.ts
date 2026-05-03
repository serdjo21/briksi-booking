"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";

/**
 * Odobrava recenziju za prikazivanje na sajtu.
 */
export async function approveReview(reviewId: string) {
  await requireAdmin();
  
  if (!reviewId) return { error: "Nedostaje ID" };
  
  try {
    await prisma.reviews.update({
      where: { id: reviewId },
      data: { approved: true },
    });
    
    revalidatePath("/admin/recenzije");
    revalidatePath("/admin");
    revalidatePath("/");
    
    return { success: true };
  } catch (error) {
    console.error("Greška pri odobravanju:", error);
    return { error: "Nije moguće odobriti recenziju" };
  }
}

/**
 * Vraća odobrenu recenziju u stanje "za odobrenje".
 * Korisno ako Ivan slučajno odobri pa hoće da povuče.
 */
export async function unapproveReview(reviewId: string) {
  await requireAdmin();
  
  if (!reviewId) return { error: "Nedostaje ID" };
  
  try {
    await prisma.reviews.update({
      where: { id: reviewId },
      data: { approved: false },
    });
    
    revalidatePath("/admin/recenzije");
    revalidatePath("/admin");
    revalidatePath("/");
    
    return { success: true };
  } catch (error) {
    console.error("Greška pri povlačenju odobrenja:", error);
    return { error: "Nije moguće povući odobrenje" };
  }
}

/**
 * Trajno briše recenziju (npr. spam, neprikladan sadržaj).
 */
export async function deleteReview(reviewId: string) {
  await requireAdmin();
  
  if (!reviewId) return { error: "Nedostaje ID" };
  
  try {
    await prisma.reviews.delete({
      where: { id: reviewId },
    });
    
    revalidatePath("/admin/recenzije");
    revalidatePath("/admin");
    revalidatePath("/");
    
    return { success: true };
  } catch (error) {
    console.error("Greška pri brisanju:", error);
    return { error: "Nije moguće obrisati recenziju" };
  }
}