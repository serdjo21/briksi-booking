import { getBookings, getBlockedSlots } from "@/data/admin/bookings";
import { BookingsListClient } from "./BookingsListClient";


export const dynamic = "force-dynamic";

export default async function RezervacijePage() {
  const [bookings, blocks] = await Promise.all([
    getBookings(),
    getBlockedSlots(),
  ]);
  
  return <BookingsListClient initialBookings={bookings} initialBlocks={blocks} />;
}