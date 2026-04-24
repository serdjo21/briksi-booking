import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { randomUUID } from "crypto";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.home_slides.deleteMany();

  await prisma.home_slides.createMany({
    data: [
      {
        id: randomUUID(),
        imageUrl: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=1200&q=80",
        alt: "Briksi salon",
        order: 1,
        active: true,
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        imageUrl: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=1200&q=80",
        alt: "Promocija meseca",
        order: 2,
        active: true,
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        imageUrl: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=1200&q=80",
        alt: "Novi frizer",
        order: 3,
        active: true,
        updatedAt: new Date(),
      },
    ],
  });

  console.log("✓ Seedovano 3 home slidera");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });