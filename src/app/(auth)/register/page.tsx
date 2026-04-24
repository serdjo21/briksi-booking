import Link from "next/link";
import { registerAction } from "./actions";

export default function RegisterPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const errorMessages: Record<string, string> = {
    exists: "Nalog sa ovim emailom već postoji.",
    invalid: "Provjeri unesene podatke.",
    consent: "Moraš prihvatiti uslove korišćenja.",
    server: "Greška na serveru. Pokušaj ponovo.",
  };

  return (
    <div>
      <div className="mb-10 text-center">
        <p className="text-[0.62rem] tracking-[0.25em] uppercase text-[#CC0000] mb-2">
          Premium Barbershop · Zemun
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-black">
          Napravi nalog
        </h1>
        <p className="text-sm text-neutral-500 mt-2">
          Prati svoje rezervacije i favorite
        </p>
      </div>

      <form action={registerAction} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="firstName" className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-2">
              Ime
            </label>
            <input
              type="text"
              name="firstName"
              id="firstName"
              required
              autoComplete="given-name"
              className="w-full px-4 py-3 border border-neutral-300 focus:border-[#CC0000] focus:outline-none text-black"
            />
          </div>
          <div>
            <label htmlFor="lastName" className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-2">
              Prezime
            </label>
            <input
              type="text"
              name="lastName"
              id="lastName"
              required
              autoComplete="family-name"
              className="w-full px-4 py-3 border border-neutral-300 focus:border-[#CC0000] focus:outline-none text-black"
            />
          </div>
        </div>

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
          <label htmlFor="phone" className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-2">
            Telefon
          </label>
          <input
            type="tel"
            name="phone"
            id="phone"
            required
            autoComplete="tel"
            placeholder="+381 60 000 0000"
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
            minLength={8}
            autoComplete="new-password"
            className="w-full px-4 py-3 border border-neutral-300 focus:border-[#CC0000] focus:outline-none text-black"
          />
          <p className="text-xs text-neutral-500 mt-1">Minimum 8 karaktera</p>
        </div>

        <label className="flex items-start gap-3 pt-2 cursor-pointer">
          <input
            type="checkbox"
            name="consent"
            required
            className="mt-1 accent-[#CC0000] w-4 h-4"
          />
          <span className="text-xs text-neutral-600 leading-relaxed">
            Slažem se sa obradom ličnih podataka za potrebe rezervacije i komunikacije.
          </span>
        </label>

        {searchParams.error && (
          <p className="text-sm text-[#CC0000]">
            {errorMessages[searchParams.error] ?? "Greška."}
          </p>
        )}

        <button
          type="submit"
          className="w-full bg-[#CC0000] hover:bg-[#AA0000] text-white py-3 font-semibold uppercase tracking-wider text-sm transition-colors"
        >
          Napravi nalog
        </button>
      </form>

      <div className="mt-8 text-center space-y-3">
        <p className="text-sm text-neutral-600">
          Već imaš nalog?{" "}
          <Link href="/login" className="text-[#CC0000] font-semibold">
            Prijavi se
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