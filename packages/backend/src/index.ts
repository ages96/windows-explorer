import Elysia from "elysia";
import { cors } from "@elysiajs/cors";
import { swagger } from "@elysiajs/swagger";
import { connectDatabase, disconnectDatabase } from "@/database/connection.ts";
import { folderRoutes, fileRoutes } from "@/interface/routes.ts";

const PORT = parseInt(process.env.PORT || "3000");

async function startServer() {
  // Connect to database
  await connectDatabase();

  const app = new Elysia()
    .use(cors())
    .use(
      swagger({
        documentation: {
          info: {
            title: "Windows Explorer API",
            version: "1.0.0",
            description:
              "API for Windows Explorer-like folder and file management application",
          },
        },
      })
    )
    .use(folderRoutes)
    .use(fileRoutes)
    .get("/health", () => ({
      status: "ok",
      timestamp: new Date().toISOString(),
    }))
    .listen(PORT);

  console.log(`✓ Server running at http://localhost:${PORT}`);
  console.log(`✓ Swagger docs at http://localhost:${PORT}/swagger`);
}

startServer().catch((error) => {
  console.error("✗ Server startup failed:", error);
  disconnectDatabase();
  process.exit(1);
});

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("SIGTERM received, shutting down gracefully...");
  await disconnectDatabase();
  process.exit(0);
});

process.on("SIGINT", async () => {
  console.log("SIGINT received, shutting down gracefully...");
  await disconnectDatabase();
  process.exit(0);
});
