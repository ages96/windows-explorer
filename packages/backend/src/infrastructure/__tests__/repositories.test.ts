import { describe, it, expect, beforeAll, afterAll } from "bun:test";
import { FolderRepository } from "@/infrastructure/repositories.ts";
import { FileRepository } from "@/infrastructure/repositories.ts";

describe("Repository Integration Tests", () => {
  let folderRepository: FolderRepository;
  let fileRepository: FileRepository;
  let testFolderId: number;

  beforeAll(() => {
    folderRepository = new FolderRepository();
    fileRepository = new FileRepository();
  });

  it("should get root folders", async () => {
    const folders = await folderRepository.getRootFolders();
    expect(folders).toBeDefined();
    expect(Array.isArray(folders)).toBe(true);
  });

  it("should get folder tree successfully", async () => {
    const tree = await folderRepository.getAllFoldersHierarchy();
    expect(tree).toBeDefined();
    expect(Array.isArray(tree)).toBe(true);
  });

  it("should handle searching folders", async () => {
    const results = await folderRepository.searchFolders("Documents");
    expect(results).toBeDefined();
    expect(Array.isArray(results)).toBe(true);
  });

  it("should handle getting files by folder", async () => {
    const rootFolders = await folderRepository.getRootFolders();
    if (rootFolders.length > 0) {
      const files = await fileRepository.getFilesByFolderId(rootFolders[0].id);
      expect(files).toBeDefined();
      expect(Array.isArray(files)).toBe(true);
    }
  });
});
