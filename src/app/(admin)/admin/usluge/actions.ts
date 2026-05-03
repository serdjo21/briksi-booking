"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";
import { randomUUID } from "crypto";
import { uploadImage, deleteImage, extractFileNameFromUrl } from "@/lib/supabase-storage";

/**
 * Toggle aktivno/neaktivno.
 */
export async function toggleServiceActive(serviceId: string, active: boolean) {
  await requireAdmin();
  
  if (!serviceId) {
    return { error: "Nedostaje ID usluge" };
  }
  
  try {
    await prisma.services.update({
      where: { id: serviceId },
      data: { 
        active,
        updatedAt: new Date(),
      },
    });
    
    revalidatePath("/admin/usluge");
    
    return { success: true };
  } catch (error) {
    console.error("Greška pri toggle-u:", error);
    return { error: "Nije moguće promeniti status" };
  }
}

/**
 * Update redosleda nakon drag-and-drop.
 * Prima niz { id, order } parova.
 */
export async function reorderServices(
  newOrder: { id: string; order: number }[]
) {
  await requireAdmin();
  
  if (!newOrder.length) {
    return { error: "Prazna lista" };
  }
  
  try {
    // Update svake usluge sa novim order-om
    await prisma.$transaction(
      newOrder.map(({ id, order }) =>
        prisma.services.update({
          where: { id },
          data: { 
            order,
            updatedAt: new Date(),
          },
        })
      )
    );
    
    revalidatePath("/admin/usluge");
    
    return { success: true };
  } catch (error) {
    console.error("Greška pri reorder-u:", error);
    return { error: "Nije moguće promeniti redosled" };
  }
}



export type ServiceFormData = {
  id?: string;
  name: string;
  category: string;
  description: string;
  durationMinutes: number;
  price: number;
  order: number;
  active: boolean;
  imageBase64?: string | null;  // base64 nove slike (ako je upload-uje)
  imageContentType?: string | null;
  removeImage?: boolean;          // true ako je obrisao postojeću sliku
};

/**
 * Kreira novu uslugu ili update-uje postojeću.
 */
export async function saveService(data: ServiceFormData) {
  await requireAdmin();
  
  // Validacija
  if (!data.name?.trim()) return { error: "Naziv je obavezan" };
  if (!data.category?.trim()) return { error: "Kategorija je obavezna" };
  if (!data.description?.trim()) return { error: "Opis je obavezan" };
  if (data.durationMinutes < 5) return { error: "Trajanje mora biti najmanje 5 minuta" };
  if (data.durationMinutes > 480) return { error: "Trajanje ne može biti više od 8 sati" };
  if (data.price < 0) return { error: "Cena ne može biti negativna" };
  if (data.price > 1000000) return { error: "Cena je nerealno visoka" };
  
  try {
    // Ako edit — povuci postojeću da znamo staru sliku
    let oldImageUrl: string | null = null;
    if (data.id) {
      const existing = await prisma.services.findUnique({
        where: { id: data.id },
        select: { imageUrl: true },
      });
      if (!existing) return { error: "Usluga ne postoji" };
      oldImageUrl = existing.imageUrl;
    }
    
    // Image handling
    let finalImageUrl: string | null = oldImageUrl;
    
    if (data.imageBase64 && data.imageContentType) {
      // Upload nove slike
      const buffer = Buffer.from(data.imageBase64, "base64");
      const ext = data.imageContentType.split("/")[1] || "jpg";
      const fileName = `${randomUUID()}.${ext}`;
      
      finalImageUrl = await uploadImage("services", fileName, buffer, data.imageContentType);
      
      // Briši staru sliku ako postoji
      if (oldImageUrl) {
        const oldFileName = extractFileNameFromUrl(oldImageUrl);
        if (oldFileName) {
          await deleteImage("services", oldFileName);
        }
      }
    } else if (data.removeImage && oldImageUrl) {
      // Korisnik je eksplicitno obrisao sliku
      const oldFileName = extractFileNameFromUrl(oldImageUrl);
      if (oldFileName) {
        await deleteImage("services", oldFileName);
      }
      finalImageUrl = null;
    }
    
    // DB upsert
    if (data.id) {
      // Update
      await prisma.services.update({
        where: { id: data.id },
        data: {
          name: data.name.trim(),
          category: data.category.trim(),
          description: data.description.trim(),
          durationMinutes: data.durationMinutes,
          price: data.price,
          order: data.order,
          active: data.active,
          imageUrl: finalImageUrl,
          updatedAt: new Date(),
        },
      });
    } else {
      // Create
      await prisma.services.create({
        data: {
          id: randomUUID(),
          name: data.name.trim(),
          category: data.category.trim(),
          description: data.description.trim(),
          durationMinutes: data.durationMinutes,
          price: data.price,
          order: data.order,
          active: data.active,
          imageUrl: finalImageUrl,
          updatedAt: new Date(),
        },
      });
    }
    
    // Revalidate cache za obje aplikacije
    revalidatePath("/admin/usluge");
    revalidatePath("/zakazi");
    revalidatePath("/cene");
    
    return { success: true };
  } catch (error) {
    console.error("Greška pri snimanju usluge:", error);
    return { error: "Nije moguće sačuvati uslugu" };
  }
}

/**
 * Soft delete — postavlja active = false.
 * Stvarno brisanje nije dozvoljeno jer postojeće rezervacije
 * imaju serviceId koji bi pukao.
 */
export async function softDeleteService(serviceId: string) {
  await requireAdmin();
  
  if (!serviceId) return { error: "Nedostaje ID usluge" };
  
  try {
    await prisma.services.update({
      where: { id: serviceId },
      data: { 
        active: false,
        updatedAt: new Date(),
      },
    });
    
    revalidatePath("/admin/usluge");
    revalidatePath("/zakazi");
    revalidatePath("/cene");
    
    return { success: true };
  } catch (error) {
    console.error("Greška pri brisanju:", error);
    return { error: "Nije moguće obrisati uslugu" };
  }
}