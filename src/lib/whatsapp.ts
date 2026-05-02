import type { BookingWithRelations } from "@/data/admin/bookings";

/**
 * Konvertuje srpski lokalni broj u internacionalni format za wa.me
 * 
 * 064/123-4567 → 381641234567
 * 0641234567   → 381641234567
 * +381641234567 → 381641234567
 */
export function formatPhoneForWhatsApp(phone: string): string {
  // Ukloni sve osim cifara
  const digitsOnly = phone.replace(/\D/g, "");
  
  // Ako počinje sa 381, vrati kako je
  if (digitsOnly.startsWith("381")) {
    return digitsOnly;
  }
  
  // Ako počinje sa 0 (lokalni format), zamijeni sa 381
  if (digitsOnly.startsWith("0")) {
    return "381" + digitsOnly.slice(1);
  }
  
  // Ako počinje sa 6 (već bez 0), dodaj 381
  if (digitsOnly.startsWith("6")) {
    return "381" + digitsOnly;
  }
  
  // Fallback — vrati kako jeste
  return digitsOnly;
}

/**
 * Formatuje datum za WhatsApp poruku.
 * Date → "petak, 2. maj"
 */
function formatDateForMessage(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const days = ["nedelja", "ponedeljak", "utorak", "sreda", "četvrtak", "petak", "subota"];
  const months = ["januar", "februar", "mart", "april", "maj", "jun", 
                  "jul", "avgust", "septembar", "oktobar", "novembar", "decembar"];
  
  return `${days[d.getDay()]}, ${d.getDate()}. ${months[d.getMonth()]}`;
}

/**
 * Tipovi WhatsApp poruka koje Ivan može da pošalje.
 */
export type WhatsAppMessageType = "confirm" | "reminder" | "cancel" | "running_late";

/**
 * Generiše tekst poruke za određeni tip.
 */
export function generateMessage(
  type: WhatsAppMessageType,
  booking: BookingWithRelations
): string {
  const dateStr = formatDateForMessage(booking.date);
  const time = booking.startTime;
  const service = booking.services.name;
  const firstName = booking.firstName;
  
  switch (type) {
    case "confirm":
      return `Pozdrav ${firstName}, vaš termin u Briksi je potvrđen za ${dateStr} u ${time}h (${service}). Vidimo se uskoro! 💈`;
    
    case "reminder":
      return `Pozdrav ${firstName}, samo da vas podsetim na termin u Briksi danas u ${time}h (${service}). Vidimo se! 💈`;
    
    case "cancel":
      return `Pozdrav ${firstName}, izvinite ali moram da otkažem termin ${dateStr} u ${time}h. Možemo li ga preraspodeliti za neki drugi termin? Hvala na razumevanju.`;
    
    case "running_late":
      return `Pozdrav ${firstName}, izvinite, kasnim oko 15 minuta sa prethodnim klijentom. Vaš termin u ${time}h će krenuti malo kasnije. Hvala na strpljenju!`;
  }
}

/**
 * Generiše wa.me link sa pred-popunjenom porukom.
 */
export function generateWhatsAppLink(
  type: WhatsAppMessageType,
  booking: BookingWithRelations
): string {
  const phone = formatPhoneForWhatsApp(booking.phone);
  const message = generateMessage(type, booking);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

/**
 * Labeli za UI dugmad.
 */
export const MESSAGE_LABELS: Record<WhatsAppMessageType, string> = {
  confirm: "Potvrda",
  reminder: "Podsetnik",
  cancel: "Otkazujem",
  running_late: "Kasnim",
};