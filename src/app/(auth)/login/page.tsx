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
        <h2 className="font-display text-5xl font-normal leading-none text-ink">
          Briksi
        </h2>
        <p className="text-[0.6rem] tracking-[0.3em] uppercase text-ink-dim font-semibold mt-1">
          Barbershop · Zemun
        </p>
      </div>

      {/* Naslov */}
      <div className="mb-8">
        <h1 className="font-display text-5xl font-normal tracking-tight text-ink leading-none">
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
            className="w-full px-4 py-3 bg-surface-elevated border border-line text-ink placeholder:text-ink-dim focus:border-ink focus:outline-none transition-colors"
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
            className="w-full px-4 py-3 bg-surface-elevated border border-line text-ink placeholder:text-ink-dim focus:border-ink focus:outline-none transition-colors"
          />
        </div>

        {params.error && (
          <div className="bg-danger/10 border border-danger/30 px-4 py-3">
            <p className="text-sm text-danger">
              Neispravna email adresa ili lozinka.
            </p>
          </div>
        )}

        <button
          type="submit"
          className="w-full bg-ink text-canvas border border-ink hover:bg-transparent hover:text-ink py-4 font-semibold uppercase tracking-[0.15em] text-xs transition-colors mt-2"
        >
          Prijavite se
        </button>
      </form>

      <div className="mt-8 text-center space-y-4">
        <p className="text-sm text-ink-muted">
          Nemate nalog?{" "}
          <Link href="/register" className="text-ink font-semibold underline underline-offset-4">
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