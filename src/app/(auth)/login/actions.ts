"use server";

import { signIn } from "@/../auth";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { prisma } from "@/lib/prisma";

export async function loginAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  try {
    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/login?error=invalid");
    }
    throw error;
  }

  // Provjeri role i redirektuj na pravo mjesto
  const user = await prisma.users.findUnique({
    where: { email: email.toLowerCase().trim() },
    select: { role: true },
  });

  if (user?.role === "ADMIN") {
    redirect("/admin");
  }

  redirect("/");
}