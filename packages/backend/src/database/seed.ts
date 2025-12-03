import { prisma } from "./connection.ts";

async function seedDatabase() {
  console.log("🌱 Starting database seed...");

  // Clear existing data
  await prisma.file.deleteMany();
  await prisma.folder.deleteMany();

  // Create root folders
  const documentsFolder = await prisma.folder.create({
    data: {
      name: "Documents",
      parentId: null,
    },
  });

  const downloadsFolder = await prisma.folder.create({
    data: {
      name: "Downloads",
      parentId: null,
    },
  });

  const picturesFolder = await prisma.folder.create({
    data: {
      name: "Pictures",
      parentId: null,
    },
  });

  // Create subfolders in Documents
  const projectsFolder = await prisma.folder.create({
    data: {
      name: "Projects",
      parentId: documentsFolder.id,
    },
  });

  const workFolder = await prisma.folder.create({
    data: {
      name: "Work",
      parentId: documentsFolder.id,
    },
  });

  // Create nested subfolders
  const webProjectFolder = await prisma.folder.create({
    data: {
      name: "WebDevelopment",
      parentId: projectsFolder.id,
    },
  });

  const srcFolder = await prisma.folder.create({
    data: {
      name: "src",
      parentId: webProjectFolder.id,
    },
  });

  const componentsFolder = await prisma.folder.create({
    data: {
      name: "components",
      parentId: srcFolder.id,
    },
  });

  // Create files
  await prisma.file.createMany({
    data: [
      {
        name: "README.md",
        folderId: documentsFolder.id,
        size: 1024,
        mimeType: "text/markdown",
      },
      {
        name: "notes.txt",
        folderId: workFolder.id,
        size: 512,
        mimeType: "text/plain",
      },
      {
        name: "package.json",
        folderId: webProjectFolder.id,
        size: 2048,
        mimeType: "application/json",
      },
      {
        name: "index.ts",
        folderId: srcFolder.id,
        size: 4096,
        mimeType: "text/typescript",
      },
      {
        name: "Button.vue",
        folderId: componentsFolder.id,
        size: 1536,
        mimeType: "text/x-vue",
      },
      {
        name: "vacation.jpg",
        folderId: picturesFolder.id,
        size: 2048000,
        mimeType: "image/jpeg",
      },
    ],
  });

  console.log("✓ Database seeded successfully");
}

seedDatabase()
  .catch((error) => {
    console.error("✗ Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
