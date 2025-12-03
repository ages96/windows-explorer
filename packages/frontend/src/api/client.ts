import axios from "axios";

const API_BASE_URL = "/api/v1";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const folderApi = {
  // Get full folder tree
  getTree: () => api.get("/folders"),

  // Get direct children of a folder
  getChildren: (folderId: number) => api.get(`/folders/${folderId}/children`),

  // Create new folder
  create: (name: string, parentId?: number) =>
    api.post("/folders", { name, parentId }),

  // Search folders
  search: (query: string) => api.get("/folders/search", { params: { q: query } }),
};

export const fileApi = {
  // Get files in a folder
  getByFolder: (folderId: number) =>
    api.get(`/files/folder/${folderId}`),

  // Create new file
  create: (name: string, folderId: number, size?: number, mimeType?: string) =>
    api.post("/files", { name, folderId, size, mimeType }),

  // Search files
  search: (query: string) => api.get("/files/search", { params: { q: query } }),
};
