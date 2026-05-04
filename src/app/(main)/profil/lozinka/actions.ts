"use server";

import bcrypt from "bcryptjs";
import { auth } from "@/../auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Unesite trenutnu lozinku."),
    newPassword: z
      .string()
      .min(8, "Nova lozinka mora imati najmanje 8 karaktera.")
      .max(100, "Lozinka je predugačka."),
    confirmPassword: z.string().min(1, "Potvrdite novu lozinku."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Lozinke se ne poklapaju.",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "Nova lozinka mora biti različita od trenutne.",
    path: ["newPassword"],
  });

export type ChangePasswordResult =
  | { success: true }
  | { success: false; error: string; fieldErrors?: Record<string, string> };

export async function changePasswordAction(
  formData: FormData
): Promise<ChangePasswordResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Niste prijavljeni." };
  }

  const raw = {
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  };

  const parsed = changePasswordSchema.safeParse(raw);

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

  const { currentPassword, newPassword } = parsed.data;

  // Učitaj trenutni hash
  const user = await prisma.users.findUnique({
    where: { id: session.user.id },
    select: { passwordHash: true },
  });

  if (!user) {
    return { success: false, error: "Nalog nije pronađen." };
  }

  // Proveri trenutnu lozinku
  const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isValid) {
    return {
      success: false,
      error: "Trenutna lozinka nije ispravna.",
      fieldErrors: { currentPassword: "Pogrešna lozinka." },
    };
  }

  // Hash-uj i sačuvaj novu
  const newHash = await bcrypt.hash(newPassword, 10);

  await prisma.users.update({
    where: { id: session.user.id },
    data: {
      passwordHash: newHash,
      updatedAt: new Date(),
    },
  });

  return { success: true };
}