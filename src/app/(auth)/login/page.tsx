import Link from "next/link";
import { loginAction } from "./actions";

export default function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  return (
    <div>
      <div className="mb-10 text-center">
        <p className="text-[0.62rem] tracking-[0.25em] uppercase text-[#CC0000] mb-2">
          Premium Barbershop · Zemun
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-black">
          Prijava
        </h1>
        <p className="text-sm text-neutral-500 mt-2">
          Uloguj se da vidiš svoje rezervacije
        </p>
      </div>

      <form action={loginAction} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-2">
            Email
          </label>
          <input
            type="email"
            name="email"
            id="email"
            required
            autoComplete="email"
            className="w-full px-4 py-3 border border-neutral-300 focus:border-[#CC0000] focus:outline-none text-black"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-2">
            Lozinka
          </label>
          <input
            type="password"
            name="password"
            id="password"
            required
            autoComplete="current-password"
            className="w-full px-4 py-3 border border-neutral-300 focus:border-[#CC0000] focus:outline-none text-black"
          />
        </div>

        {searchParams.error && (
          <p className="text-sm text-[#CC0000]">
            Pogrešan email ili lozinka.
          </p>
        )}

        <button
          type="submit"
          className="w-full bg-[#CC0000] hover:bg-[#AA0000] text-white py-3 font-semibold uppercase tracking-wider text-sm transition-colors"
        >
          Prijavi se
        </button>
      </form>

      <div className="mt-8 text-center space-y-3">
        <p className="text-sm text-neutral-600">
          Nemaš nalog?{" "}
          <Link href="/register" className="text-[#CC0000] font-semibold">
            Registruj se
          </Link>
        </p>
        <Link
          href="/"
          className="block text-xs uppercase tracking-wider text-neutral-500"
        >
          ← Nazad na početnu
        </Link>
      </div>
    </div>
  );
}