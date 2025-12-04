import { prisma } from "@/database/connection.ts";
import type { Folder, File } from "@prisma/client";

export class FolderRepository {
  async getRootFolders(): Promise<Folder[]> {
    return prisma.folder.findMany({
      where: { parentId: null },
      orderBy: { name: "asc" },
    });
  }

  async getFolderById(id: number): Promise<Folder | null> {
    return prisma.folder.findUnique({
      where: { id },
    });
  }

  async getFolderWithChildren(id: number) {
    return prisma.folder.findUnique({
      where: { id },
      include: {
        children: {
          orderBy: { name: "asc" },
        },
        files: {
          orderBy: { name: "asc" },
        },
      },
    });
  }

  async getFolderTree(id?: number) {
    const folders = id
      ? await prisma.folder.findMany({
          where: { parentId: id },
          orderBy: { name: "asc" },
          include: {
            children: { orderBy: { name: "asc" } },
            files: { orderBy: { name: "asc" } },
          },
        })
      : await prisma.folder.findMany({
          where: { parentId: null },
          orderBy: { name: "asc" },
          include: {
            children: { orderBy: { name: "asc" } },
            files: { orderBy: { name: "asc" } },
          },
        });

    return folders;
  }

  async getAllFoldersHierarchy() {
    return prisma.folder.findMany({
      where: { parentId: null },
      orderBy: { name: "asc" },
      include: {
        children: {
          orderBy: { name: "asc" },
          include: {
            children: {
              orderBy: { name: "asc" },
            },
            files: {
              orderBy: { name: "asc" },
            },
          },
        },
        files: {
          orderBy: { name: "asc" },
        },
      },
    });
  }

  async getDirectChildren(folderId: number) {
    return prisma.folder.findUnique({
      where: { id: folderId },
      select: {
        id: true,
        name: true,
        children: {
          orderBy: { name: "asc" },
        },
        files: {
          orderBy: { name: "asc" },
        },
      },
    });
  }

  async createFolder(name: string, parentId?: number): Promise<Folder> {
    return prisma.folder.create({
      data: {
        name,
        parentId: parentId || null,
      },
    });
  }

  async updateFolder(
    id: number,
    data: { name?: string; parentId?: number | null }
  ): Promise<Folder> {
    return prisma.folder.update({
      where: { id },
      data,
    });
  }

  async deleteFolder(id: number): Promise<Folder> {
    return prisma.folder.delete({
      where: { id },
    });
  }

  async searchFolders(query: string) {
    return prisma.folder.findMany({
      where: {
        name: {
          contains: query,
        },
      },
      orderBy: { name: "asc" },
      take: 50,
    });
  }

  async searchFoldersPaged(query: string, take = 50, skip = 0) {
    return prisma.folder.findMany({
      where: { name: { contains: query } },
      orderBy: { name: "asc" },
      take,
      skip,
    });
  }
}

export class FileRepository {
  async getFilesByFolderId(folderId: number): Promise<File[]> {
    return prisma.file.findMany({
      where: { folderId },
      orderBy: { name: "asc" },
    });
  }

  async getFileById(id: number): Promise<File | null> {
    return prisma.file.findUnique({
      where: { id },
    });
  }

  async createFile(
    name: string,
    folderId: number,
    size: number = 0,
    mimeType: string = "application/octet-stream"
  ): Promise<File> {
    return prisma.file.create({
      data: {
        name,
        folderId,
        size,
        mimeType,
      },
    });
  }

  async updateFile(
    id: number,
    data: { name?: string; size?: number; mimeType?: string }
  ): Promise<File> {
    return prisma.file.update({
      where: { id },
      data,
    });
  }

  async deleteFile(id: number): Promise<File> {
    return prisma.file.delete({
      where: { id },
    });
  }

  async searchFiles(query: string) {
    return prisma.file.findMany({
      where: {
        name: {
          contains: query,
        },
      },
      orderBy: { name: "asc" },
      take: 50,
    });
  }
  async searchFilesPaged(query: string, take = 50, skip = 0) {
    return prisma.file.findMany({
      where: { name: { contains: query } },
      orderBy: { name: "asc" },
      take,
      skip,
    });
  }
}
