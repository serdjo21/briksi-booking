import { auth } from "@/../auth";
import { redirect } from "next/navigation";

/**
 * Server-side helper za zaštitu /admin ruta.
 * Pozovi na vrhu svakog admin layout-a ili page-a.
 * 
 * - Nije ulogovan → redirect na /login
 * - Ulogovan ali nije admin → redirect na home
 * - Admin → vraća session
 */
export async function requireAdmin() {
  const session = await auth();
  
  if (!session?.user) {
    redirect("/login");
  }
  
  if (session.user.role !== "ADMIN") {
    redirect("/");
  }
  
  return session;
}