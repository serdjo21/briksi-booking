"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";
import { randomUUID } from "crypto";
import { uploadImage, deleteImage, extractFileNameFromUrl } from "@/lib/supabase-storage";

export type GalleryImageInput = {
  id?: string;
  alt: string;
  order: number;
  imageBase64?: string | null;
  imageContentType?: string | null;
};

/**
 * Kreira novu sliku ili update-uje alt/order postojeće.
 */
export async function saveGalleryImage(data: GalleryImageInput) {
  await requireAdmin();
  
  if (!data.alt?.trim()) {
    return { error: "Alt tekst je obavezan" };
  }
  
  try {
    // Edit mode — povuci postojeću za case sa novom slikom
    let oldImageUrl: string | null = null;
    if (data.id) {
      const existing = await prisma.gallery.findUnique({
        where: { id: data.id },
        select: { imageUrl: true },
      });
      if (!existing) return { error: "Slika ne postoji" };
      oldImageUrl = existing.imageUrl;
    } else {
      // Nova — slika je obavezna
      if (!data.imageBase64 || !data.imageContentType) {
        return { error: "Slika je obavezna za novu galerijsku stavku" };
      }
    }
    
    // Image handling
    let finalImageUrl = oldImageUrl;
    
    if (data.imageBase64 && data.imageContentType) {
      const buffer = Buffer.from(data.imageBase64, "base64");
      const ext = data.imageContentType.split("/")[1] || "jpg";
      const fileName = `${randomUUID()}.${ext}`;
      
      finalImageUrl = await uploadImage("gallery", fileName, buffer, data.imageContentType);
      
      // Briši staru sliku ako postoji
      if (oldImageUrl) {
        const oldFileName = extractFileNameFromUrl(oldImageUrl);
        if (oldFileName) {
          await deleteImage("gallery", oldFileName);
        }
      }
    }
    
    if (!finalImageUrl) {
      return { error: "Nije moguće sačuvati bez slike" };
    }
    
    // DB upsert
    if (data.id) {
      await prisma.gallery.update({
        where: { id: data.id },
        data: {
          alt: data.alt.trim(),
          order: data.order,
          imageUrl: finalImageUrl,
        },
      });
    } else {
      await prisma.gallery.create({
        data: {
          id: randomUUID(),
          alt: data.alt.trim(),
          order: data.order,
          imageUrl: finalImageUrl,
        },
      });
    }
    
    revalidatePath("/admin/galerija");
    revalidatePath("/");
    revalidatePath("/galerija");
    
    return { success: true };
  } catch (error) {
    console.error("Greška pri snimanju galerije:", error);
    return { error: "Nije moguće sačuvati sliku" };
  }
}

/**
 * Briše sliku iz galerije (i iz baze i iz storage-a).
 */
export async function deleteGalleryImage(id: string) {
  await requireAdmin();
  
  if (!id) return { error: "Nedostaje ID" };
  
  try {
    const image = await prisma.gallery.findUnique({
      where: { id },
      select: { imageUrl: true },
    });
    
    if (!image) return { error: "Slika ne postoji" };
    
    // Briši iz storage-a
    const fileName = extractFileNameFromUrl(image.imageUrl);
    if (fileName) {
      await deleteImage("gallery", fileName);
    }
    
    // Briši iz baze
    await prisma.gallery.delete({
      where: { id },
    });
    
    revalidatePath("/admin/galerija");
    revalidatePath("/");
    revalidatePath("/galerija");
    
    return { success: true };
  } catch (error) {
    console.error("Greška pri brisanju:", error);
    return { error: "Nije moguće obrisati sliku" };
  }
}

/**
 * Update redosleda nakon drag-and-drop.
 */
export async function reorderGalleryImages(
  newOrder: { id: string; order: number }[]
) {
  await requireAdmin();
  
  if (!newOrder.length) return { error: "Prazna lista" };
  
  try {
    await prisma.$transaction(
      newOrder.map(({ id, order }) =>
        prisma.gallery.update({
          where: { id },
          data: { order },
        })
      )
    );
    
    revalidatePath("/admin/galerija");
    revalidatePath("/");
    revalidatePath("/galerija");
    
    return { success: true };
  } catch (error) {
    console.error("Greška pri reorder-u:", error);
    return { error: "Nije moguće promeniti redosled" };
  }
}