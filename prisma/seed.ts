// This project uses a JSON file-based store (src/lib/store.ts) instead of Prisma models.
// Data is managed via the admin dashboard at /admin.
// This seed file is intentionally empty.

async function main() {
  console.log("No Prisma seed needed — data is managed via /admin dashboard.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
