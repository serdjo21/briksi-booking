import { redirect } from "next/navigation";

// Spojeno sa /termini. Ruta ostaje zbog linkova u već poslatim email-ovima.
export default function RezervacijePage() {
  redirect("/termini");
}
