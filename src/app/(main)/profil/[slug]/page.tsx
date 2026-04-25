import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { notFound } from "next/navigation";

const PAGES: Record<string, { title: string; description: string }> = {
  podaci: {
    title: "Moji podaci",
    description: "Uskoro ćeš moći da menjaš ime, email i broj telefona.",
  },
  stilovi: {
    title: "Moji stilovi",
    description: "Sačuvaj omiljene frizure i predloži ih frizeru pri sledećoj rezervaciji.",
  },
  lozinka: {
    title: "Promena lozinke",
    description: "Uskoro ćeš moći da promeniš svoju lozinku iz aplikacije.",
  },
  galerija: {
    title: "Galerija",
    description: "Pogledaj kako izgleda salon i radove naših frizera.",
  },
  lokacija: {
    title: "Lokacija i kontakt",
    description: "Adresa, radno vreme i kontakt informacije.",
  },
  uslovi: {
    title: "Uslovi korišćenja",
    description: "Pravila korišćenja Briksi aplikacije.",
  },
  privatnost: {
    title: "Zaštita podataka",
    description: "Kako čuvamo i obrađujemo tvoje podatke.",
  },
  obrisi: {
    title: "Obriši nalog",
    description: "Trajno brisanje naloga i svih povezanih podataka. Ova akcija se ne može opozvati.",
  },
};

export default async function ProfileSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = PAGES[slug];

  if (!page) {
    notFound();
  }

  return (
    <div className="px-6 pt-12 pb-8">
      <Link
        href="/profil"
        className="inline-flex items-center gap-1 text-[0.62rem] tracking-[0.2em] uppercase text-ink-dim font-semibold mb-6"
      >
        <ChevronLeft className="w-4 h-4" /> Nazad
      </Link>

      <h1 className="text-4xl font-bold tracking-tight text-ink leading-[1.05]">
        {page.title}
      </h1>
      <p className="text-sm text-ink-muted mt-4 leading-relaxed max-w-sm">
        {page.description}
      </p>

      <div className="mt-8 inline-block px-3 py-1.5 bg-surface border border-line rounded-full">
        <p className="text-[0.6rem] tracking-[0.2em] uppercase text-ink-dim font-semibold">
          Uskoro
        </p>
      </div>
    </div>
  );
}