const DAYS_SR = [
  "nedelja",
  "ponedeljak",
  "utorak",
  "sreda",
  "četvrtak",
  "petak",
  "subota",
];

const MONTHS_SR = [
  "januar",
  "februar",
  "mart",
  "april",
  "maj",
  "jun",
  "jul",
  "avgust",
  "septembar",
  "oktobar",
  "novembar",
  "decembar",
];

export function formatBookingDate(date: Date) {
  const day = DAYS_SR[date.getDay()];
  const dayNum = date.getDate();
  const month = MONTHS_SR[date.getMonth()];
  return `${day}, ${dayNum}. ${month}`;
}

export function formatPrice(price: number | { toString(): string }) {
  const num = typeof price === "number" ? price : Number(price.toString());
  return new Intl.NumberFormat("sr-RS", {
    maximumFractionDigits: 0,
  }).format(num);
}

export function toDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Format za email-ove: "sreda, 6. maj 2026."
 * (sa godinom, jer se email čuva i kasnije čita)
 */
export function formatBookingDateLong(date: Date) {
  const day = DAYS_SR[date.getDay()];
  const dayNum = date.getDate();
  const month = MONTHS_SR[date.getMonth()];
  const year = date.getFullYear();
  return `${day}, ${dayNum}. ${month} ${year}.`;
}