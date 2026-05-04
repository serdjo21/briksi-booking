"use server";

import { auth } from "@/../auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function cancelBookingAction(bookingId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Niste prijavljeni." };
  }

  // Validacija ID-ja (basic, da ne pukne baza)
  if (typeof bookingId !== "string" || bookingId.length < 10 || bookingId.length > 50) {
    return { success: false, error: "Neispravan ID rezervacije." };
  }

  const booking = await prisma.bookings.findUnique({
    where: { id: bookingId },
    select: {
      id: true,
      userId: true,
      status: true,
      date: true,
      startTime: true,
    },
  });

  if (!booking) {
    return { success: false, error: "Rezervacija ne postoji." };
  }

  // Provera vlasništva
  if (booking.userId !== session.user.id) {
    return { success: false, error: "Nemate dozvolu za ovu akciju." };
  }

  // Već otkazana ili završena
  if (booking.status === "CANCELLED") {
    return { success: false, error: "Rezervacija je već otkazana." };
  }
  if (booking.status === "COMPLETED") {
    return { success: false, error: "Završena rezervacija ne može da se otkaže." };
  }

  // Provera 1h pre termina
  const [hours, minutes] = booking.startTime.split(":").map(Number);
  const bookingDateTime = new Date(booking.date);
  bookingDateTime.setHours(hours, minutes, 0, 0);

  const oneHourBefore = new Date(bookingDateTime.getTime() - 60 * 60 * 1000);
  const now = new Date();

  if (now > oneHourBefore) {
    return {
      success: false,
      error: "Otkazivanje nije moguće manje od 1h pre termina. Kontaktirajte salon direktno.",
    };
  }

  // Sve OK — otkaži
  await prisma.bookings.update({
    where: { id: bookingId },
    data: {
      status: "CANCELLED",
      updatedAt: new Date(),
    },
  });

  revalidatePath("/profil/rezervacije");
  revalidatePath("/admin/rezervacije"); // Ivan vidi promenu

  return { success: true };
}