// prisma/seed.ts
import { PrismaClient } from "../app/generated/prisma/client"; // Sesuaikan path client lo

const prisma = new PrismaClient();

async function main() {
  const amenitiesData = [
    { name: "WiFi" },
    { name: "Toilet" },
    { name: "Musholla" },
    { name: "Parkir Luas" },
    { name: "Kantin" },
    { name: "Locker" },
    { name: "Ruang Ganti" },
    { name: "Tribun" },
    { name: "CCTV" },
    { name: "Sewa Sepatu" },
  ];

  console.log("🌱 Mulai seeding amenities...");

  for (const item of amenitiesData) {
    // Cek dulu biar ga duplikat
    const existing = await prisma.amenities.findFirst({
      where: { name: item.name },
    });

    if (!existing) {
      await prisma.amenities.create({
        data: { name: item.name },
      });
    }
  }

  console.log("✅ Seeding selesai!");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
