"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/../auth";
import { redirect } from "next/navigation";
import { randomUUID } from "crypto";
import { sendEmail } from "@/lib/email";
import { generateICS, icsToBase64 } from "@/lib/ics";
import { BookingConfirmation } from "@/emails/BookingConfirmation";
import { NewBookingNotification } from "@/emails/NewBookingNotification";
import { formatBookingDateLong, formatPrice } from "@/lib/format";

export async function createBookingAction(formData: FormData) {
  const serviceId = formData.get("serviceId") as string;
  const dateStr = formData.get("date") as string;
  const startTime = formData.get("startTime") as string;
  const endTime = formData.get("endTime") as string;
  const firstName = (formData.get("firstName") as string)?.trim();
  const lastName = (formData.get("lastName") as string)?.trim();
  const phone = (formData.get("phone") as string)?.trim();
  const email = (formData.get("email") as string)?.toLowerCase().trim();
  const note = (formData.get("note") as string)?.trim() || null;

  if (
    !serviceId ||
    !dateStr ||
    !startTime ||
    !endTime ||
    !firstName ||
    !lastName ||
    !phone ||
    !email
  ) {
    redirect("/zakazi?error=invalid");
  }

  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));

  // Provjeri konflikt još jednom (race condition zaštita)
  const conflict = await prisma.bookings.findFirst({
    where: {
      date,
      status: { in: ["PENDING", "CONFIRMED"] },
      OR: [
        {
          startTime: { lt: endTime },
          endTime: { gt: startTime },
        },
      ],
    },
  });

  if (conflict) {
    redirect("/zakazi?error=conflict");
  }

  const session = await auth();
  const userId = session?.user?.id ?? null;

  const id = randomUUID();

  // Učitaj service podatke (treba nam ime, trajanje, cena za email)
  const service = await prisma.services.findUnique({
    where: { id: serviceId },
    select: {
      id: true,
      name: true,
      durationMinutes: true,
      price: true,
    },
  });

  if (!service) {
    redirect("/zakazi?error=invalid");
  }

  try {
    await prisma.bookings.create({
      data: {
        id,
        userId,
        serviceId,
        date,
        startTime,
        endTime,
        firstName,
        lastName,
        phone,
        email,
        note,
        status: "CONFIRMED",
        updatedAt: new Date(),
      },
    });
  } catch {
    redirect("/zakazi?error=server");
  }

  // ─── EMAIL — fire and forget ──────────────────────────
  // (ne čekamo, ako padne ne sme da pokvari rezervaciju)

  const dateLabel = formatBookingDateLong(date);
  const priceFormatted = formatPrice(Number(service.price));

  // Stats za Ivanov email
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(todayStart);
  todayEnd.setDate(todayEnd.getDate() + 1);

  const weekEnd = new Date(todayStart);
  weekEnd.setDate(weekEnd.getDate() + 7);

  const [todayCount, weekCount] = await Promise.all([
    prisma.bookings.count({
      where: {
        date: { gte: todayStart, lt: todayEnd },
        status: { in: ["PENDING", "CONFIRMED"] },
      },
    }),
    prisma.bookings.count({
      where: {
        date: { gte: todayStart, lt: weekEnd },
        status: { in: ["PENDING", "CONFIRMED"] },
      },
    }),
  ]);

  // ICS attachment
  const icsContent = generateICS({
    uid: id,
    title: `${service.name} · Briksi`,
    description: `Rezervacija u Briksi Barbershop\n\nUsluga: ${service.name}\nTrajanje: ${service.durationMinutes} min\nCena: ${priceFormatted} RSD`,
    location: "Backa 25, Zemun, 11080 Beograd",
    startDate: date,
    startTime,
    endTime,
  });

  // 1. Klijentu — potvrda + ICS
  sendEmail({
    to: email,
    subject: `Vaš termin je potvrđen — ${dateLabel.replace(/\.$/, "")} u ${startTime}`,
    react: BookingConfirmation({
      firstName,
      serviceName: service.name,
      dateLabel,
      startTime,
      endTime,
      durationMinutes: service.durationMinutes,
      price: priceFormatted,
      bookingId: id.slice(0, 8),
    }),
    attachments: [
      {
        filename: "rezervacija.ics",
        content: icsToBase64(icsContent),
      },
    ],
  }).catch((err) => {
    console.error("Booking confirmation email failed:", err);
  });

  // 2. Ivanu — obaveštenje
  sendEmail({
    to: process.env.ADMIN_EMAIL ?? "office@briksi.rs",
    subject: `Nova rezervacija: ${firstName} ${lastName} — ${dateLabel.replace(/\.$/, "")} u ${startTime}`,
    react: NewBookingNotification({
      clientFirstName: firstName,
      clientLastName: lastName,
      clientPhone: phone,
      clientEmail: email,
      serviceName: service.name,
      dateLabel,
      startTime,
      endTime,
      durationMinutes: service.durationMinutes,
      price: priceFormatted,
      note: note ?? undefined,
      todayCount,
      weekCount,
    }),
  }).catch((err) => {
    console.error("Admin notification email failed:", err);
  });

  redirect(`/zakazi/uspeh?id=${id}`);
}