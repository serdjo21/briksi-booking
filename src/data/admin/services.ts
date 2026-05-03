import { prisma } from "@/lib/prisma";

/**
 * Vraća sve usluge (i aktivne i neaktivne), sortirane po order-u.
 */
export async function getAllServices() {
  const services = await prisma.services.findMany({
    orderBy: { order: "asc" },
  });
  
  // Decimal → number za serijalizaciju
  return services.map(s => ({
    ...s,
    price: Number(s.price),
  }));
}

/**
 * Vraća jednu uslugu po ID-u.
 */
export async function getServiceById(id: string) {
  const service = await prisma.services.findUnique({
    where: { id },
  });
  
  if (!service) return null;
  
  return {
    ...service,
    price: Number(service.price),
  };
}

/**
 * Vraća sve unique kategorije iz postojećih usluga.
 * Koristi se za autocomplete u formi.
 */
export async function getServiceCategories() {
  const services = await prisma.services.findMany({
    select: { category: true },
    distinct: ["category"],
    orderBy: { category: "asc" },
  });
  
  return services.map(s => s.category);
}

export type ServiceWithPrice = Awaited<ReturnType<typeof getAllServices>>[number];