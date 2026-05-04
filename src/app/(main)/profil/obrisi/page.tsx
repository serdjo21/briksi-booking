import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft, AlertTriangle } from "lucide-react";
import { auth } from "@/../auth";
import { DeleteAccountForm } from "@/components/DeleteAccountForm";

export const dynamic = "force-dynamic";

export default async function ObrisiNalogPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  return (
    <div className="pb-8">
      {/* Header */}
      <div className="px-6 pt-12 mb-8">
        <Link
          href="/profil"
          className="inline-flex items-center gap-1 text-[0.62rem] uppercase tracking-[0.2em] text-ink-dim font-semibold mb-3 hover:text-ink transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Profil
        </Link>
        <h1 className="text-4xl font-bold tracking-tight text-ink leading-[1.05]">
          Brisanje naloga
        </h1>
      </div>

      {/* Upozorenje kartica */}
      <div className="px-6 mb-6">
        <div className="bg-ferrari/5 border border-ferrari/30 rounded-2xl p-5">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-ferrari/10 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-ferrari" />
            </div>
            <div>
              <p className="font-bold text-ink">Trajno brisanje naloga</p>
              <p className="text-sm text-ink-muted mt-1">
                Ova radnja se ne može poništiti.
              </p>
            </div>
          </div>

          <div className="text-sm text-ink-muted space-y-2 pl-12">
            <p>Brisanjem naloga:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Vaši lični podaci biće trajno uklonjeni.</li>
              <li>
                Istorija rezervacija ostaje u sistemu kao anonimna (potrebno
                salonu za poreske i statističke evidencije).
              </li>
              <li>Vaše recenzije biće obrisane.</li>
              <li>
                Predstojeće rezervacije ostaju aktivne — molimo Vas da ih{" "}
                <Link
                  href="/profil/rezervacije"
                  className="text-ferrari font-semibold hover:underline"
                >
                  prvo otkažete
                </Link>{" "}
                ako ne želite da dođete.
              </li>
            </ul>
          </div>
        </div>
      </div>

      <DeleteAccountForm />
    </div>
  );
}