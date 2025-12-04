import Elysia, { t } from "elysia";
import { FolderRepository, FileRepository } from "@/infrastructure/repositories.ts";
import { FolderService, FileService } from "@/application/services.ts";
import {
  ValidationError,
  NotFoundError,
  isValidFolderName,
  sanitizeFolderName,
} from "@/utils/helpers.ts";

// Initialize repositories and services
const folderRepository = new FolderRepository();
const fileRepository = new FileRepository();

const folderService = new FolderService(folderRepository);
const fileService = new FileService(fileRepository);

export const folderRoutes = new Elysia({ prefix: "/api/v1/folders" })
  .get("/", async () => {
    try {
      const data = await folderService.getFolderTree();
      return {
        success: true,
        data,
      };
    } catch (error) {
      throw new Error((error as Error).message);
    }
  })
  .get("/:id/children", async ({ params }) => {
    try {
      const folderId = parseInt(params.id);
      if (isNaN(folderId)) {
        throw new ValidationError("Invalid folder ID");
      }
      const children = await folderService.getDirectChildren(folderId);
      return {
        success: true,
        data: children,
      };
    } catch (error) {
      throw error;
    }
  })
  .post(
    "/",
    async ({ body }) => {
      try {
        if (!isValidFolderName(body.name)) {
          throw new ValidationError(
            "Invalid folder name. Name must be 1-255 characters and not contain invalid path characters."
          );
        }
        const sanitizedName = sanitizeFolderName(body.name);
        const folder = await folderService.createFolder(
          sanitizedName,
          body.parentId
        );
        return {
          success: true,
          data: folder,
        };
      } catch (error) {
        throw error;
      }
    },
    {
      body: t.Object({
        name: t.String({ minLength: 1 }),
        parentId: t.Optional(t.Number()),
      }),
    }
  )
  .get("/search", async ({ query }) => {
    try {
      if (!query.q || query.q.length < 2) {
        throw new ValidationError("Search query must be at least 2 characters");
      }
      const limit = query.limit ? parseInt(query.limit as string, 10) : 50;
      const offset = query.offset ? parseInt(query.offset as string, 10) : 0;

      if (isNaN(limit) || limit <= 0) {
        throw new ValidationError("Invalid 'limit' parameter");
      }
      if (isNaN(offset) || offset < 0) {
        throw new ValidationError("Invalid 'offset' parameter");
      }

      const results = await folderService.searchFoldersPaged(
        query.q,
        limit,
        offset
      );
      return {
        success: true,
        data: results,
      };
    } catch (error) {
      throw error;
    }
  });

export const fileRoutes = new Elysia({ prefix: "/api/v1/files" })
  .get("/folder/:folderId", async ({ params }) => {
    try {
      const folderId = parseInt(params.folderId);
      if (isNaN(folderId)) {
        throw new ValidationError("Invalid folder ID");
      }
      const files = await fileService.getFilesByFolderId(folderId);
      return {
        success: true,
        data: files,
      };
    } catch (error) {
      throw error;
    }
  })
  .post(
    "/",
    async ({ body }) => {
      try {
        if (!isValidFolderName(body.name)) {
          throw new ValidationError("Invalid file name");
        }
        const file = await fileService.createFile(
          sanitizeFolderName(body.name),
          body.folderId,
          body.size,
          body.mimeType
        );
        return {
          success: true,
          data: file,
        };
      } catch (error) {
        throw error;
      }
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
    try {
      if (!query.q || query.q.length < 2) {
        throw new ValidationError("Search query must be at least 2 characters");
      }
      const limit = query.limit ? parseInt(query.limit as string, 10) : 50;
      const offset = query.offset ? parseInt(query.offset as string, 10) : 0;

      if (isNaN(limit) || limit <= 0) {
        throw new ValidationError("Invalid 'limit' parameter");
      }
      if (isNaN(offset) || offset < 0) {
        throw new ValidationError("Invalid 'offset' parameter");
      }

      const results = await fileService.searchFilesPaged(query.q, limit, offset);
      return {
        success: true,
        data: results,
      };
    } catch (error) {
      throw error;
    }
  });
