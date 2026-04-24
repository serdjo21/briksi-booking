"use server";

import { prisma } from "@/lib/prisma";
import { signIn } from "@/../auth";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { randomUUID } from "crypto";

export async function registerAction(formData: FormData) {
  const firstName = (formData.get("firstName") as string)?.trim();
  const lastName = (formData.get("lastName") as string)?.trim();
  const email = (formData.get("email") as string)?.toLowerCase().trim();
  const phone = (formData.get("phone") as string)?.trim();
  const password = formData.get("password") as string;
  const consent = formData.get("consent") === "on";

  if (!firstName || !lastName || !email || !phone || !password) {
    redirect("/register?error=invalid");
  }

  if (password.length < 8) {
    redirect("/register?error=invalid");
  }

  if (!consent) {
    redirect("/register?error=consent");
  }

  const existing = await prisma.users.findUnique({ where: { email } });
  if (existing) {
    redirect("/register?error=exists");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    await prisma.users.create({
      data: {
        id: randomUUID(),
        email,
        passwordHash,
        firstName,
        lastName,
        phone,
        consent: true,
        role: "CLIENT",
        updatedAt: new Date(),
      },
    });
  } catch {
    redirect("/register?error=server");
  }

  await signIn("credentials", {
    email,
    password,
    redirect: false,
  });

  redirect("/");
}