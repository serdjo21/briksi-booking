import { redirect } from "next/navigation";

// Pravni tekst se održava na jednom mestu — na briksi.rs
export default function PrivatnostPage() {
  redirect("https://www.briksi.rs/politika-privatnosti");
}
