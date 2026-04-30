import Link from "next/link";
import { registerAction } from "./actions";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  const errorMessages: Record<string, string> = {
    exists: "Nalog sa unetom email adresom već postoji.",
    invalid: "Proverite unete podatke i pokušajte ponovo.",
    consent: "Neophodno je prihvatanje uslova korišćenja.",
    server: "Došlo je do greške na serveru. Molimo pokušajte ponovo.",
  };

  return (
    <div>
      {/* Logo / Brand */}
      <div className="mb-10 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-ink">
          BRIKSI<span className="text-ferrari">.</span>
        </h2>
        <p className="text-[0.6rem] tracking-[0.3em] uppercase text-ink-dim font-semibold mt-1">
          Barbershop · Zemun
        </p>
      </div>

      {/* Naslov */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-ink leading-[1.05]">
          Registracija
        </h1>
        <p className="text-sm text-ink-muted mt-3">
          Kreirajte nalog za pristup rezervacijama i sačuvanim stilovima.
        </p>
      </div>

      <form action={registerAction} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="firstName"
              className="block text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-ink-dim mb-2"
            >
              Ime
            </label>
            <input
              type="text"
              name="firstName"
              id="firstName"
              required
              autoComplete="given-name"
              className="w-full px-4 py-3 bg-surface-elevated border border-line rounded-xl text-ink placeholder:text-ink-dim focus:border-ferrari focus:outline-none transition-colors"
            />
          </div>
          <div>
            <label
              htmlFor="lastName"
              className="block text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-ink-dim mb-2"
            >
              Prezime
            </label>
            <input
              type="text"
              name="lastName"
              id="lastName"
              required
              autoComplete="family-name"
              className="w-full px-4 py-3 bg-surface-elevated border border-line rounded-xl text-ink placeholder:text-ink-dim focus:border-ferrari focus:outline-none transition-colors"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-ink-dim mb-2"
          >
            Email adresa
          </label>
          <input
            type="email"
            name="email"
            id="email"
            required
            autoComplete="email"
            className="w-full px-4 py-3 bg-surface-elevated border border-line rounded-xl text-ink placeholder:text-ink-dim focus:border-ferrari focus:outline-none transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor="phone"
            className="block text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-ink-dim mb-2"
          >
            Broj telefona
          </label>
          <input
            type="tel"
            name="phone"
            id="phone"
            required
            autoComplete="tel"
            placeholder="+381 60 000 0000"
            className="w-full px-4 py-3 bg-surface-elevated border border-line rounded-xl text-ink placeholder:text-ink-dim focus:border-ferrari focus:outline-none transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-ink-dim mb-2"
          >
            Lozinka
          </label>
          <input
            type="password"
            name="password"
            id="password"
            required
            minLength={8}
            autoComplete="new-password"
            className="w-full px-4 py-3 bg-surface-elevated border border-line rounded-xl text-ink placeholder:text-ink-dim focus:border-ferrari focus:outline-none transition-colors"
          />
          <p className="text-xs text-ink-dim mt-2">Najmanje 8 karaktera.</p>
        </div>

        <label className="flex items-start gap-3 pt-2 cursor-pointer">
          <input
            type="checkbox"
            name="consent"
            required
            className="mt-1 accent-ferrari w-4 h-4 shrink-0"
          />
          <span className="text-xs text-ink-muted leading-relaxed">
            Saglasan sam sa obradom ličnih podataka u svrhu rezervacije i komunikacije, u skladu sa{" "}
            <Link href="/profil/uslovi" className="text-ink underline">
              Uslovima korišćenja
            </Link>{" "}
            i{" "}
            <Link href="/profil/privatnost" className="text-ink underline">
              Politikom privatnosti
            </Link>
            .
          </span>
        </label>

        {params.error && (
          <div className="bg-ferrari/10 border border-ferrari/30 rounded-lg px-4 py-3">
            <p className="text-sm text-ferrari">
              {errorMessages[params.error] ?? "Došlo je do greške."}
            </p>
          </div>
        )}

        <button
          type="submit"
          className="w-full bg-ferrari hover:bg-ferrari-dark text-white py-4 font-semibold uppercase tracking-[0.15em] text-xs transition-colors rounded-full mt-2"
        >
          Kreirajte nalog
        </button>
      </form>

      <div className="mt-8 text-center space-y-4">
        <p className="text-sm text-ink-muted">
          Već imate nalog?{" "}
          <Link href="/login" className="text-ferrari font-semibold">
            Prijavite se
          </Link>
        </p>
        <Link
          href="/"
          className="block text-[0.62rem] uppercase tracking-[0.2em] text-ink-dim font-semibold"
        >
          ← Povratak na početnu
        </Link>
      </div>
    </div>
  );
}