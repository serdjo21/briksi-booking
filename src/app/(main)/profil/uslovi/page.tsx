import { redirect } from "next/navigation";

// Pravni tekst se održava na jednom mestu — na briksi.rs
export default function UsloviPage() {
  redirect("https://www.briksi.rs/uslovi-koriscenja");
}
