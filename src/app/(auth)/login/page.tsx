import Link from "next/link";
import { loginAction } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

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
          Prijava
        </h1>
        <p className="text-sm text-ink-muted mt-3">
          Pristupite svom nalogu i pratite rezervacije.
        </p>
      </div>

      <form action={loginAction} className="space-y-4">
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
            autoComplete="current-password"
            className="w-full px-4 py-3 bg-surface-elevated border border-line rounded-xl text-ink placeholder:text-ink-dim focus:border-ferrari focus:outline-none transition-colors"
          />
        </div>

        {params.error && (
          <div className="bg-ferrari/10 border border-ferrari/30 rounded-lg px-4 py-3">
            <p className="text-sm text-ferrari">
              Neispravna email adresa ili lozinka.
            </p>
          </div>
        )}

        <button
          type="submit"
          className="w-full bg-ferrari hover:bg-ferrari-dark text-white py-4 font-semibold uppercase tracking-[0.15em] text-xs transition-colors rounded-full mt-2"
        >
          Prijavite se
        </button>
      </form>

      <div className="mt-8 text-center space-y-4">
        <p className="text-sm text-ink-muted">
          Nemate nalog?{" "}
          <Link href="/register" className="text-ferrari font-semibold">
            Registrujte se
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