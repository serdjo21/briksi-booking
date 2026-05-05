"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";
import type { BookingStatus } from "@/generated/prisma/client";
import { sendEmail } from "@/lib/email";
import { BookingCancelledByAdmin } from "@/emails/BookingCancelledByAdmin";
import { formatBookingDateLong } from "@/lib/format";

/**
 * Promijeni status rezervacije.
 * Ako Ivan menja status u CANCELLED, šaljemo email klijentu.
 */
export async function updateBookingStatus(
  bookingId: string,
  newStatus: BookingStatus
) {
  await requireAdmin();

  if (!bookingId) {
    return { error: "Nedostaje ID rezervacije" };
  }

  try {
    // Učitaj rezervaciju PRE update-a (treba nam stari status + podaci klijenta)
    const booking = await prisma.bookings.findUnique({
      where: { id: bookingId },
      include: {
        services: {
          select: { name: true },
        },
      },
    });

    if (!booking) {
      return { error: "Rezervacija ne postoji" };
    }

    const wasActive =
      booking.status === "PENDING" || booking.status === "CONFIRMED";
    const isCancellingNow = newStatus === "CANCELLED" && wasActive;

    await prisma.bookings.update({
      where: { id: bookingId },
      data: {
        status: newStatus,
        updatedAt: new Date(),
      },
    });

    revalidatePath("/admin/rezervacije");
    revalidatePath("/admin");

    // Ako je Ivan upravo otkazao aktivnu rezervaciju → email klijentu
    if (isCancellingNow && booking.email) {
      const dateLabel = formatBookingDateLong(booking.date);

      sendEmail({
        to: booking.email,
        subject: `Vaš termin je otkazan — ${dateLabel.replace(/\.$/, "")}`,
        react: BookingCancelledByAdmin({
          firstName: booking.firstName,
          serviceName: booking.services.name,
          dateLabel,
          startTime: booking.startTime,
        }),
      }).catch((err) => {
        console.error("Cancellation email failed:", err);
      });
    }

    return { success: true };
  } catch (error) {
    console.error("Greška pri promjeni statusa:", error);
    return { error: "Nije moguće promijeniti status" };
  }
}

/**
 * Trajno obriši rezervaciju.
 * Dozvoljeno samo za CANCELLED i COMPLETED rezervacije.
 */
export async function deleteBooking(bookingId: string) {
  await requireAdmin();

  if (!bookingId) {
    return { error: "Nedostaje ID rezervacije" };
  }

  try {
    const booking = await prisma.bookings.findUnique({
      where: { id: bookingId },
      select: { status: true },
    });

    if (!booking) {
      return { error: "Rezervacija ne postoji" };
    }

    if (booking.status === "PENDING" || booking.status === "CONFIRMED") {
      return {
        error: "Ne možeš obrisati aktivnu rezervaciju. Prvo je otkaži.",
      };
    }

    await prisma.bookings.delete({
      where: { id: bookingId },
    });

    revalidatePath("/admin/rezervacije");
    revalidatePath("/admin");

    return { success: true };
  } catch (error) {
    console.error("Greška pri brisanju:", error);
    return { error: "Nije moguće obrisati rezervaciju" };
  }
}