import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";
import { HIGHLIGHTS_DATA, MASONRY_VIDEOS, SPEECHES_DATA } from "../src/data/mockData";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create an admin user (admin / password)
  const passwordHash = await bcrypt.hash("password123", 10);
  const admin = await prisma.adminUser.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      passwordHash,
    },
  });
  console.log("Created admin user:", admin.username);

  // Clear existing data (optional, but good for fresh seeds)
  await prisma.video.deleteMany();
  await prisma.speech.deleteMany();

  // Combine highlights and masonry videos, removing duplicates by title
  const allVideos = [...HIGHLIGHTS_DATA, ...MASONRY_VIDEOS];
  const uniqueVideos = Array.from(new Map(allVideos.map((v) => [v.title, v])).values());

  console.log(`Seeding ${uniqueVideos.length} videos...`);
  for (const video of uniqueVideos) {
    await prisma.video.create({
      data: {
        title: video.title,
        duration: video.duration,
        category: video.category,
        thumbnailUrl: video.thumbnailUrl,
        videoUrl: video.videoUrl,
        platform: video.platform || "YouTube",
        views: video.views || "",
        date: video.date || "",
        description: video.description || "",
        isFeatured: video.isFeatured || false,
        badge: video.badge || null,
      },
    });
  }

  console.log(`Seeding ${SPEECHES_DATA.length} speeches...`);
  for (const speech of SPEECHES_DATA) {
    await prisma.speech.create({
      data: {
        title: speech.title,
        event: speech.event,
        date: speech.date,
        location: speech.location,
        thumbnailUrl: speech.thumbnailUrl,
        videoUrl: speech.videoUrl,
        platform: speech.platform || "YouTube",
        description: speech.description || "",
      },
    });
  }

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
