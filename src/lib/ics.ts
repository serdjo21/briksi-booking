import "server-only";

type ICSParams = {
  uid: string;          // unique ID rezervacije
  title: string;        // npr. "Šišanje · Briksi"
  description: string;
  location: string;     // adresa salona
  startDate: Date;      // datum rezervacije
  startTime: string;    // "HH:mm"
  endTime: string;      // "HH:mm"
};

/**
 * Generiše ICS file string za Europe/Belgrade timezone.
 * Format prati RFC 5545 + VTIMEZONE blok za Beograd.
 */
export function generateICS(params: ICSParams): string {
  const { uid, title, description, location, startDate, startTime, endTime } =
    params;

  const datePart = formatDatePart(startDate);
  const dtStart = `${datePart}T${stripColon(startTime)}00`;
  const dtEnd = `${datePart}T${stripColon(endTime)}00`;
  const dtStamp = formatTimestamp(new Date());

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Briksi//Booking System//SR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE",
    "TZID:Europe/Belgrade",
    "BEGIN:STANDARD",
    "DTSTART:19701025T030000",
    "TZOFFSETFROM:+0200",
    "TZOFFSETTO:+0100",
    "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
    "TZNAME:CET",
    "END:STANDARD",
    "BEGIN:DAYLIGHT",
    "DTSTART:19700329T020000",
    "TZOFFSETFROM:+0100",
    "TZOFFSETTO:+0200",
    "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
    "TZNAME:CEST",
    "END:DAYLIGHT",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    `UID:${uid}@briksi.rs`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;TZID=Europe/Belgrade:${dtStart}`,
    `DTEND;TZID=Europe/Belgrade:${dtEnd}`,
    `SUMMARY:${escapeICS(title)}`,
    `DESCRIPTION:${escapeICS(description)}`,
    `LOCATION:${escapeICS(location)}`,
    "STATUS:CONFIRMED",
    "BEGIN:VALARM",
    "TRIGGER:-PT1H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeICS(title)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.join("\r\n");
}

function formatDatePart(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

function stripColon(time: string): string {
  return time.replace(":", "");
}

function formatTimestamp(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  const h = String(date.getUTCHours()).padStart(2, "0");
  const min = String(date.getUTCMinutes()).padStart(2, "0");
  const s = String(date.getUTCSeconds()).padStart(2, "0");
  return `${y}${m}${d}T${h}${min}${s}Z`;
}

function escapeICS(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

/**
 * Pretvara ICS string u base64 (Resend zahteva base64 za attachments).
 */
export function icsToBase64(ics: string): string {
  return Buffer.from(ics, "utf-8").toString("base64");
}