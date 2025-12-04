import { FolderRepository, FileRepository } from "@/infrastructure/repositories.ts";

export class FolderService {
  private folderRepository: FolderRepository;

  constructor(folderRepository: FolderRepository) {
    this.folderRepository = folderRepository;
  }

  async getRootFolders() {
    return this.folderRepository.getRootFolders();
  }

  async getFolderTree() {
    return this.folderRepository.getAllFoldersHierarchy();
  }

  async getDirectChildren(folderId: number) {
    const folder = await this.folderRepository.getDirectChildren(folderId);
    if (!folder) {
      throw new Error(`Folder with id ${folderId} not found`);
    }
    return folder;
  }

  async createFolder(name: string, parentId?: number) {
    if (!name || name.trim().length === 0) {
      throw new Error("Folder name cannot be empty");
    }

    // Validate parent folder exists if parentId is provided
    if (parentId) {
      const parent = await this.folderRepository.getFolderById(parentId);
      if (!parent) {
        throw new Error(`Parent folder with id ${parentId} not found`);
      }
    }

    return this.folderRepository.createFolder(name, parentId);
  }

  async searchFolders(query: string) {
    if (!query || query.trim().length === 0) {
      throw new Error("Search query cannot be empty");
    }
    return this.folderRepository.searchFolders(query);
  }
  
  async searchFoldersPaged(query: string, take = 50, skip = 0) {
    if (!query || query.trim().length === 0) {
      throw new Error("Search query cannot be empty");
    }
    return this.folderRepository.searchFoldersPaged(query, take, skip);
  }
}

export class FileService {
  private fileRepository: FileRepository;

  constructor(fileRepository: FileRepository) {
    this.fileRepository = fileRepository;
  }

  async getFilesByFolderId(folderId: number) {
    return this.fileRepository.getFilesByFolderId(folderId);
  }

  async createFile(
    name: string,
    folderId: number,
    size: number = 0,
    mimeType: string = "application/octet-stream"
  ) {
    if (!name || name.trim().length === 0) {
      throw new Error("File name cannot be empty");
    }

    return this.fileRepository.createFile(name, folderId, size, mimeType);
  }

  async searchFiles(query: string) {
    if (!query || query.trim().length === 0) {
      throw new Error("Search query cannot be empty");
    }
    return this.fileRepository.searchFiles(query);
  }
  
  async searchFilesPaged(query: string, take = 50, skip = 0) {
    if (!query || query.trim().length === 0) {
      throw new Error("Search query cannot be empty");
    }
    return this.fileRepository.searchFilesPaged(query, take, skip);
  }
}
