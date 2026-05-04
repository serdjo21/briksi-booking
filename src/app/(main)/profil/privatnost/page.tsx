import Link from "next/link";
import { ChevronLeft, Shield } from "lucide-react";

export default function PrivatnostPage() {
  return (
    <div className="pb-8">
      <div className="px-6 pt-12 mb-8">
        <Link href="/profil" className="inline-flex items-center gap-1 text-[0.62rem] uppercase tracking-[0.2em] text-ink-dim font-semibold mb-3 hover:text-ink transition-colors">
          <ChevronLeft className="w-4 h-4" /> Profil
        </Link>
        <h1 className="text-4xl font-bold tracking-tight text-ink leading-[1.05]">Zaštita podataka</h1>
      </div>

      <div className="px-6">
        <div className="bg-surface border border-line rounded-2xl p-6 text-center">
          <div className="inline-flex w-12 h-12 rounded-full bg-canvas border border-line items-center justify-center mb-4">
            <Shield className="w-5 h-5 text-ink-dim" strokeWidth={1.8} />
          </div>
          <p className="text-ink font-semibold">U pripremi</p>
          <p className="text-sm text-ink-muted mt-2 leading-relaxed">
            Politika privatnosti stupa na snagu nakon registracije firme. Vaši podaci su čuvani sigurno i neće biti deljeni sa trećim licima. Za sva pitanja pišite na{" "}
            <a href="mailto:office@briksi.rs" className="text-ferrari font-semibold">office@briksi.rs</a>.
          </p>
        </div>
      </div>
    </div>
  );
}