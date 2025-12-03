import { describe, it, expect, beforeAll, afterAll } from "bun:test";
import { FolderRepository } from "@/infrastructure/repositories.ts";
import { FolderService } from "@/application/services.ts";
import { ValidationError } from "@/utils/helpers.ts";

describe("FolderService", () => {
  let folderService: FolderService;
  let folderRepository: FolderRepository;

  beforeAll(() => {
    folderRepository = new FolderRepository();
    folderService = new FolderService(folderRepository);
  });

  it("should throw validation error when creating folder with empty name", async () => {
    try {
      await folderService.createFolder("");
      expect(false).toBe(true); // Should not reach here
    } catch (error: any) {
      expect(error.message).toContain("cannot be empty");
    }
  });

  it("should throw validation error when creating folder with whitespace-only name", async () => {
    try {
      await folderService.createFolder("   ");
      expect(false).toBe(true); // Should not reach here
    } catch (error: any) {
      expect(error.message).toContain("cannot be empty");
    }
  });

  it("should throw validation error when searching with empty query", async () => {
    try {
      await folderService.searchFolders("");
      expect(false).toBe(true); // Should not reach here
    } catch (error: any) {
      expect(error.message).toContain("cannot be empty");
    }
  });

  it("should throw error when getting children of non-existent folder", async () => {
    try {
      await folderService.getDirectChildren(99999);
      expect(false).toBe(true); // Should not reach here
    } catch (error: any) {
      expect(error.message).toContain("not found");
    }
  });

  it("should retrieve folder tree successfully", async () => {
    const tree = await folderService.getFolderTree();
    expect(tree).toBeDefined();
    expect(Array.isArray(tree)).toBe(true);
  });

  it("should retrieve root folders successfully", async () => {
    const folders = await folderService.getRootFolders();
    expect(folders).toBeDefined();
    expect(Array.isArray(folders)).toBe(true);
  });
});
