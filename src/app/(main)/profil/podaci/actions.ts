"use server";

import { auth, signIn } from "@/../auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const updateProfileSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "Ime mora imati najmanje 2 karaktera.")
    .max(50, "Ime je predugačko."),
  lastName: z
    .string()
    .trim()
    .min(2, "Prezime mora imati najmanje 2 karaktera.")
    .max(50, "Prezime je predugačko."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Neispravna email adresa."),
  phone: z
    .string()
    .trim()
    .min(6, "Broj telefona je prekratak.")
    .max(20, "Broj telefona je predugačak.")
    .regex(/^[0-9+\s\-()]+$/, "Telefon sme da sadrži samo brojeve i + - ( )"),
});

export type UpdateProfileResult =
  | { success: true }
  | { success: false; error: string; fieldErrors?: Record<string, string> };

export async function updateProfileAction(
  formData: FormData
): Promise<UpdateProfileResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Niste prijavljeni." };
  }

  const raw = {
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
  };

  const parsed = updateProfileSchema.safeParse(raw);

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (typeof field === "string" && !fieldErrors[field]) {
        fieldErrors[field] = issue.message;
      }
    }
    return {
      success: false,
      error: "Proverite unete podatke.",
      fieldErrors,
    };
  }

  const { firstName, lastName, email, phone } = parsed.data;

  // Email unique check (samo ako je promenjen)
  const currentUser = await prisma.users.findUnique({
    where: { id: session.user.id },
    select: { email: true },
  });

  if (!currentUser) {
    return { success: false, error: "Nalog nije pronađen." };
  }

  if (email !== currentUser.email) {
    const existing = await prisma.users.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existing) {
      return {
        success: false,
        error: "Ova email adresa je već u upotrebi.",
        fieldErrors: { email: "Email je već u upotrebi." },
      };
    }
  }

  await prisma.users.update({
    where: { id: session.user.id },
    data: {
      firstName,
      lastName,
      email,
      phone,
      updatedAt: new Date(),
    },
  });

  revalidatePath("/profil");
  revalidatePath("/profil/podaci");
  revalidatePath("/admin/rezervacije");

  return { success: true };
}