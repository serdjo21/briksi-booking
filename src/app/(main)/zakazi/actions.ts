"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/../auth";
import { redirect } from "next/navigation";
import { randomUUID } from "crypto";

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

  redirect(`/zakazi/uspeh?id=${id}`);
}