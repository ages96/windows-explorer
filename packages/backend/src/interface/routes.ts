import Elysia, { t } from "elysia";
import { FolderRepository, FileRepository } from "@/infrastructure/repositories.ts";
import { FolderService, FileService } from "@/application/services.ts";

// Initialize repositories and services
const folderRepository = new FolderRepository();
const fileRepository = new FileRepository();

const folderService = new FolderService(folderRepository);
const fileService = new FileService(fileRepository);

export const folderRoutes = new Elysia({ prefix: "/api/v1/folders" })
  .get("/", async () => {
    return {
      success: true,
      data: await folderService.getFolderTree(),
    };
  })
  .get("/:id/children", async ({ params }) => {
    const children = await folderService.getDirectChildren(
      parseInt(params.id)
    );
    return {
      success: true,
      data: children,
    };
  })
  .post(
    "/",
    async ({ body }) => {
      const folder = await folderService.createFolder(body.name, body.parentId);
      return {
        success: true,
        data: folder,
      };
    },
    {
      body: t.Object({
        name: t.String({ minLength: 1 }),
        parentId: t.Optional(t.Number()),
      }),
    }
  )
  .get("/search", async ({ query }) => {
    const results = await folderService.searchFolders(query.q);
    return {
      success: true,
      data: results,
    };
  });

export const fileRoutes = new Elysia({ prefix: "/api/v1/files" })
  .get("/folder/:folderId", async ({ params }) => {
    const files = await fileService.getFilesByFolderId(
      parseInt(params.folderId)
    );
    return {
      success: true,
      data: files,
    };
  })
  .post(
    "/",
    async ({ body }) => {
      const file = await fileService.createFile(
        body.name,
        body.folderId,
        body.size,
        body.mimeType
      );
      return {
        success: true,
        data: file,
      };
    },
    {
      body: t.Object({
        name: t.String({ minLength: 1 }),
        folderId: t.Number(),
        size: t.Optional(t.Number({ default: 0 })),
        mimeType: t.Optional(
          t.String({ default: "application/octet-stream" })
        ),
      }),
    }
  )
  .get("/search", async ({ query }) => {
    const results = await fileService.searchFiles(query.q);
    return {
      success: true,
      data: results,
    };
  });
