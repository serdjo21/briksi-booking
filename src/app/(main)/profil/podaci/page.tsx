import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { auth } from "@/../auth";
import { ProfileEditForm } from "@/components/ProfileEditForm";

export const dynamic = "force-dynamic";

export default async function PodaciPage() {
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
        <h1 className="font-display text-5xl font-normal tracking-tight text-ink leading-none">
          Lični podaci
        </h1>
        <p className="text-sm text-ink-muted mt-3">
          Ažurirajte svoje podatke. Promene se odmah primenjuju.
        </p>
      </div>

      <ProfileEditForm
        defaultValues={{
          firstName: session.user.firstName ?? "",
          lastName: session.user.lastName ?? "",
          email: session.user.email ?? "",
          phone: session.user.phone ?? "",
        }}
      />
    </div>
  );
}