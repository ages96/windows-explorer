import { describe, it, expect, beforeAll, afterAll } from "bun:test";
import { FolderRepository } from "@/infrastructure/repositories.ts";
import { FolderService } from "@/application/services.ts";

describe("FolderService", () => {
  let folderService: FolderService;
  let folderRepository: FolderRepository;

  beforeAll(() => {
    folderRepository = new FolderRepository();
    folderService = new FolderService(folderRepository);
  });

  it("should throw error when creating folder with empty name", async () => {
    try {
      await folderService.createFolder("");
      expect(false).toBe(true); // Should not reach here
    } catch (error: any) {
      expect(error.message).toContain("cannot be empty");
    }
  });

  it("should throw error when searching with empty query", async () => {
    try {
      await folderService.searchFolders("");
      expect(false).toBe(true); // Should not reach here
    } catch (error: any) {
      expect(error.message).toContain("cannot be empty");
    }
  });
});
