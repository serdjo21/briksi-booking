"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";
import { randomUUID } from "crypto";
import { uploadImage, deleteImage, extractFileNameFromUrl } from "@/lib/supabase-storage";

export type HomeSlideInput = {
  id?: string;
  alt: string;
  order: number;
  active: boolean;
  imageBase64?: string | null;
  imageContentType?: string | null;
};

export async function saveHomeSlide(data: HomeSlideInput) {
  await requireAdmin();
  
  if (!data.alt?.trim()) return { error: "Alt tekst je obavezan" };
  
  try {
    let oldImageUrl: string | null = null;
    if (data.id) {
      const existing = await prisma.home_slides.findUnique({
        where: { id: data.id },
        select: { imageUrl: true },
      });
      if (!existing) return { error: "Slajd ne postoji" };
      oldImageUrl = existing.imageUrl;
    } else {
      if (!data.imageBase64 || !data.imageContentType) {
        return { error: "Slika je obavezna za novi slajd" };
      }
    }
    
    let finalImageUrl = oldImageUrl;
    
    if (data.imageBase64 && data.imageContentType) {
      const buffer = Buffer.from(data.imageBase64, "base64");
      const ext = data.imageContentType.split("/")[1] || "jpg";
      const fileName = `${randomUUID()}.${ext}`;
      
      finalImageUrl = await uploadImage("gallery", fileName, buffer, data.imageContentType);
      
      if (oldImageUrl) {
        const oldFileName = extractFileNameFromUrl(oldImageUrl);
        if (oldFileName) {
          await deleteImage("gallery", oldFileName);
        }
      }
    }
    
    if (!finalImageUrl) return { error: "Nije moguće sačuvati bez slike" };
    
    if (data.id) {
      await prisma.home_slides.update({
        where: { id: data.id },
        data: {
          alt: data.alt.trim(),
          order: data.order,
          active: data.active,
          imageUrl: finalImageUrl,
          updatedAt: new Date(),
        },
      });
    } else {
      await prisma.home_slides.create({
        data: {
          id: randomUUID(),
          alt: data.alt.trim(),
          order: data.order,
          active: data.active,
          imageUrl: finalImageUrl,
          updatedAt: new Date(),
        },
      });
    }
    
    revalidatePath("/admin/home-slajdovi");
    revalidatePath("/");
    
    return { success: true };
  } catch (error) {
    console.error("Greška pri snimanju slajda:", error);
    return { error: "Nije moguće sačuvati slajd" };
  }
}

export async function toggleHomeSlideActive(slideId: string, active: boolean) {
  await requireAdmin();
  
  if (!slideId) return { error: "Nedostaje ID" };
  
  try {
    await prisma.home_slides.update({
      where: { id: slideId },
      data: { 
        active,
        updatedAt: new Date(),
      },
    });
    
    revalidatePath("/admin/home-slajdovi");
    revalidatePath("/");
    
    return { success: true };
  } catch (error) {
    console.error("Greška pri toggle-u:", error);
    return { error: "Nije moguće promeniti status" };
  }
}

export async function deleteHomeSlide(id: string) {
  await requireAdmin();
  
  if (!id) return { error: "Nedostaje ID" };
  
  try {
    const slide = await prisma.home_slides.findUnique({
      where: { id },
      select: { imageUrl: true },
    });
    
    if (!slide) return { error: "Slajd ne postoji" };
    
    const fileName = extractFileNameFromUrl(slide.imageUrl);
    if (fileName) {
      await deleteImage("gallery", fileName);
    }
    
    await prisma.home_slides.delete({
      where: { id },
    });
    
    revalidatePath("/admin/home-slajdovi");
    revalidatePath("/");
    
    return { success: true };
  } catch (error) {
    console.error("Greška pri brisanju:", error);
    return { error: "Nije moguće obrisati slajd" };
  }
}

export async function reorderHomeSlides(
  newOrder: { id: string; order: number }[]
) {
  await requireAdmin();
  
  if (!newOrder.length) return { error: "Prazna lista" };
  
  try {
    await prisma.$transaction(
      newOrder.map(({ id, order }) =>
        prisma.home_slides.update({
          where: { id },
          data: { 
            order,
            updatedAt: new Date(),
          },
        })
      )
    );
    
    revalidatePath("/admin/home-slajdovi");
    revalidatePath("/");
    
    return { success: true };
  } catch (error) {
    console.error("Greška pri reorder-u:", error);
    return { error: "Nije moguće promeniti redosled" };
  }
}