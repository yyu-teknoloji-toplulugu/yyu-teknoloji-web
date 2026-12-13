// Başlangıç seed betiği — #8 numaralı veritabanı görevinde Prisma modelleri eklendikten sonra doldurulacaktır.

async function main(): Promise<void> {
  console.log("Seed script is ready for Prisma models.");
}

main().catch((error: unknown) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
