"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/../auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export type DeleteAccountResult =
  | { success: true }
  | { success: false; error: string };

export async function deleteAccountAction(
  formData: FormData
): Promise<DeleteAccountResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Niste prijavljeni." };
  }

  const password = formData.get("password");
  const confirmation = formData.get("confirmation");

  if (typeof password !== "string" || password.length === 0) {
    return { success: false, error: "Unesite lozinku." };
  }

  if (confirmation !== "OBRIŠI") {
    return {
      success: false,
      error: 'Morate ukucati "OBRIŠI" velikim slovima da potvrdite brisanje.',
    };
  }

  const userId = session.user.id;

  // Učitaj korisnika i proveri lozinku
  const user = await prisma.users.findUnique({
    where: { id: userId },
    select: { passwordHash: true, role: true },
  });

  if (!user) {
    return { success: false, error: "Nalog nije pronađen." };
  }

  // Spreči admin da slučajno obriše svoj nalog kroz klijentski tok
  if (user.role === "ADMIN") {
    return {
      success: false,
      error: "Admin nalozi ne mogu da se brišu kroz ovu stranicu.",
    };
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    return { success: false, error: "Pogrešna lozinka." };
  }

  // ANONIMIZACIJA + brisanje
  await prisma.$transaction([
    // 1. Anonimizuj sve rezervacije (zadržava istoriju za Ivana)
    prisma.bookings.updateMany({
      where: { userId },
      data: {
        userId: null,
        firstName: "Anonimni",
        lastName: "klijent",
        email: "",
        phone: "",
        updatedAt: new Date(),
      },
    }),

    // 2. Obriši recenzije (nema smisla recenzija bez autora)
    prisma.reviews.deleteMany({
      where: { userId },
    }),

    // 3. Obriši sačuvane stilove (cascade je već u shemi, ali eksplicitno za sigurnost)
    prisma.user_styles.deleteMany({
      where: { userId },
    }),

    // 4. Obriši user red
    prisma.users.delete({
      where: { id: userId },
    }),
  ]);

  // Revalidacija
  revalidatePath("/admin/rezervacije");
  revalidatePath("/admin/recenzije");

  return { success: true };
}

export async function signOutAfterDelete() {
  await signOut({ redirectTo: "/?obrisano=1" });
}