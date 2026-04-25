import { redirect } from "next/navigation";
import { auth } from "@/../auth";
import { logoutAction } from "./actions";
import { ProfileMenuItem } from "@/components/ProfileMenuItem";
import { LogOut, Trash2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProfilPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const initials =
    (session.user.firstName?.[0] ?? "") +
    (session.user.lastName?.[0] ?? "");

  return (
    <div className="pb-8">
      {/* Header */}
      <div className="px-6 pt-12">
        <h1 className="text-4xl font-bold tracking-tight text-ink leading-[1.05]">
          Profil
        </h1>
      </div>

      {/* User info card */}
      <div className="px-6 mt-8">
        <div className="bg-surface border border-line rounded-2xl p-5 flex items-center gap-4">
          <div className="w-14 h-14 bg-canvas border border-line-bright rounded-full flex items-center justify-center text-ink font-bold text-base shrink-0">
            {initials.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-base text-ink truncate">
              {session.user.firstName} {session.user.lastName}
            </p>
            <p className="text-xs text-ink-muted truncate mt-0.5">
              {session.user.email}
            </p>
            {session.user.phone && (
              <p className="text-xs text-ink-muted truncate mt-0.5">
                {session.user.phone}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Sekcija: Nalog */}
      <div className="mt-8">
        <p className="px-6 text-[0.6rem] tracking-[0.25em] uppercase text-ink-dim font-semibold mb-3">
          Nalog
        </p>
        <div className="border-t border-line">
          <ProfileMenuItem href="/profil/podaci" label="Moji podaci" />
          <ProfileMenuItem href="/profil/stilovi" label="Moji stilovi" />
          <ProfileMenuItem href="/profil/lozinka" label="Promena lozinke" />
        </div>
      </div>

      {/* Sekcija: O Briksi-ju */}
      <div className="mt-8">
        <p className="px-6 text-[0.6rem] tracking-[0.25em] uppercase text-ink-dim font-semibold mb-3">
          O Briksi-ju
        </p>
        <div className="border-t border-line">
          <ProfileMenuItem href="/profil/galerija" label="Galerija" />
          <ProfileMenuItem href="/profil/lokacija" label="Lokacija i kontakt" />
        </div>
      </div>

      {/* Sekcija: Pravno */}
      <div className="mt-8">
        <p className="px-6 text-[0.6rem] tracking-[0.25em] uppercase text-ink-dim font-semibold mb-3">
          Pravno
        </p>
        <div className="border-t border-line">
          <ProfileMenuItem href="/profil/uslovi" label="Uslovi korišćenja" />
          <ProfileMenuItem href="/profil/privatnost" label="Zaštita podataka" />
        </div>
      </div>

      {/* Sekcija: Akcije */}
      <div className="mt-8 border-t border-line">
        <form action={logoutAction}>
          <button
            type="submit"
            className="w-full flex items-center justify-between px-6 py-4 border-b border-line hover:bg-surface transition-colors"
          >
            <div className="flex items-center gap-3">
              <LogOut className="w-4 h-4 text-ink-muted" strokeWidth={1.8} />
              <span className="text-ink font-medium text-sm">Odjavi se</span>
            </div>
          </button>
        </form>

        <ProfileMenuItem
          href="/profil/obrisi"
          label="Obriši nalog"
          icon={<Trash2 className="w-4 h-4" strokeWidth={1.8} />}
          danger
        />
      </div>
    </div>
  );
}