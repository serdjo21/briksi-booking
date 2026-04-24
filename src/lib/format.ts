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