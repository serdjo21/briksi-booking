import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/../auth";
import { getUserBookings } from "@/data/db";
import { ProfileTabs } from "@/components/ProfileTabs";
import { logoutAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function ProfilPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const { upcoming, past, cancelled } = await getUserBookings(session.user.id);

  const initials =
    (session.user.firstName?.[0] ?? "") +
    (session.user.lastName?.[0] ?? "");

  // Serijalizujemo Decimal
  const serialize = (list: typeof upcoming) =>
    list.map((b) => ({
      id: b.id,
      date: b.date.toISOString(),
      startTime: b.startTime,
      endTime: b.endTime,
      status: b.status,
      note: b.note,
      services: {
        name: b.services.name,
        durationMinutes: b.services.durationMinutes,
        price: b.services.price.toString(),
      },
    }));

  return (
    <div className="pb-8">
      {/* Header */}
      <div className="px-6 pt-12">
        <p className="text-[0.62rem] tracking-[0.25em] uppercase text-ferrari mb-2">
          Tvoj nalog
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-black">
          Profil
        </h1>
      </div>

      {/* User info card */}
      <div className="px-6 mt-8">
        <div className="bg-black text-white p-6 flex items-center gap-4">
          <div className="w-14 h-14 bg-ferrari flex items-center justify-center text-white font-bold text-lg tabular-nums shrink-0">
            {initials.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-lg truncate">
              {session.user.firstName} {session.user.lastName}
            </p>
            <p className="text-xs text-neutral-400 truncate">
              {session.user.email}
            </p>
            {session.user.phone && (
              <p className="text-xs text-neutral-400 truncate mt-0.5">
                {session.user.phone}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Tabs + bookings */}
      <div className="mt-8">
        <ProfileTabs
          upcoming={serialize(upcoming)}
          past={serialize(past)}
          cancelled={serialize(cancelled)}
        />
      </div>

      {/* Logout */}
      <div className="px-6 mt-12">
        <form action={logoutAction}>
          <button
            type="submit"
            className="w-full border border-neutral-300 text-black py-3 font-semibold uppercase tracking-wider text-sm hover:bg-neutral-50 transition-colors"
          >
            Odjavi se
          </button>
        </form>
      </div>
    </div>
  );
}