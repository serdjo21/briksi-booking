import { auth } from "@/../auth";
import { getActiveServices, getWorkingHours } from "@/data/db";
import { BookingFlow } from "@/components/BookingFlow";

export const dynamic = "force-dynamic";

export default async function ZakaziPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const session = await auth();

  const [services, workingHours] = await Promise.all([
    getActiveServices(),
    getWorkingHours(),
  ]);

  const serializedServices = services.map((s) => ({
    id: s.id,
    name: s.name,
    category: s.category,
    description: s.description,
    durationMinutes: s.durationMinutes,
    price: s.price.toString(),
  }));

  const closedDays = workingHours.filter((wh) => wh.isClosed).map((wh) => wh.dayOfWeek);

  const userInfo = session?.user
    ? {
        firstName: session.user.firstName ?? "",
        lastName: session.user.lastName ?? "",
        email: session.user.email ?? "",
        phone: session.user.phone ?? "",
      }
    : null;

  return (
    <BookingFlow
      services={serializedServices}
      closedDays={closedDays}
      userInfo={userInfo}
      error={params.error}
    />
  );
}