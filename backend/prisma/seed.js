import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const defaultServices = [
  {
    imageUrl:
      "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=900&q=80",
    name: "Erkaklar soch kesimi",
    description:
      "Yuz tuzilishingizga mos klassik yoki zamonaviy uslubdagi professional soch kesimi.",
    features: [
      "Bosh yuvish va yengil massaj",
      "Qaychi va mashinkada aniq shakl",
      "Premium styling vositasi bilan ukladka",
    ],
    oldPrice: 120000,
    newPrice: 90000,
    category: "Soch",
    duration: "45 daqiqa",
  },
  {
    imageUrl:
      "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=900&q=80",
    name: "Skin Fade",
    description:
      "Noldan boshlab silliq o'tish texnikasi bilan yaratilgan toza va o'tkir soch turmagi.",
    features: [
      "0 dan silliq gradient (fade) o'tish",
      "Bo'yin va chakkalar konturini tekislash",
      "Bosh yuvish va matoviy pasta bilan turmak",
    ],
    oldPrice: 150000,
    newPrice: 115000,
    category: "Soch",
    duration: "50 daqiqa",
  },
  {
    imageUrl:
      "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=900&q=80",
    name: "Soqol shakli va ustara",
    description:
      "Soqolga ideal geometrik shakl berish, issiq sochiq bug'i va an'anaviy ustara parvarishi.",
    features: [
      "Bug'li issiq sochiq bilan terini yumshatish",
      "Xavfsiz bir martalik ustara bilan kontur",
      "Tinchlantiruvchi losyon va soqol yog'i",
    ],
    oldPrice: 85000,
    newPrice: 65000,
    category: "Soqol",
    duration: "30 daqiqa",
  },
  {
    imageUrl:
      "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=900&q=80",
    name: "Kombo: Soch + Soqol",
    description:
      "To'liq obraz yangilanishi: soch kesimi, fade, soqol dizayni va parvarish muolajalari.",
    features: [
      "Istalgan turdagi erkaklar soch kesimi",
      "Soqol shakli va ustara bilan tozalash",
      "Bosh yuvish, issiq sochiq va yakuniy ukladka",
    ],
    oldPrice: 210000,
    newPrice: 155000,
    category: "Kombo",
    duration: "75 daqiqa",
  },
];

async function main() {
  const count = await prisma.service.count();
  if (count === 0) {
    await prisma.service.createMany({ data: defaultServices });
    console.log("Seeded 4 default BARBER & CO. services.");
  } else {
    console.log(`Database already has ${count} services. Skipping seed.`);
  }
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
