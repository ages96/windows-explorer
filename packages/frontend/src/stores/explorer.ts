import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { folderApi, fileApi } from "@/api/client";

export interface Folder {
  id: number;
  name: string;
  parentId: number | null;
  children?: Folder[];
  files?: File[];
}

export interface File {
  id: number;
  name: string;
  size: number;
  mimeType: string;
  createdAt: string;
}

export const useExplorerStore = defineStore("explorer", () => {
  // State
  const folders = ref<Folder[]>([]);
  const selectedFolderId = ref<number | null>(null);
  const selectedFolderChildren = ref<{
    folders: Folder[];
    files: File[];
  } | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const searchResults = ref<{ folders: Folder[]; files: File[] } | null>(null);
  const expandedFolders = ref<Set<number>>(new Set());

  // Computed
  const selectedFolder = computed(() => {
    if (!selectedFolderId.value) return null;
    return findFolderById(folders.value, selectedFolderId.value);
  });

  // Helper function to find folder by ID recursively
  const findFolderById = (
    folders: Folder[],
    id: number
  ): Folder | undefined => {
    for (const folder of folders) {
      if (folder.id === id) return folder;
      if (folder.children) {
        const found = findFolderById(folder.children, id);
        if (found) return found;
      }
    }
    return undefined;
  };

  // Actions
  const loadFolderTree = async () => {
    loading.value = true;
    error.value = null;
    try {
      const response = await folderApi.getTree();
      folders.value = response.data.data;
    } catch (err: any) {
      error.value = err.message || "Failed to load folders";
    } finally {
      loading.value = false;
    }
  };

  const selectFolder = async (folderId: number) => {
    selectedFolderId.value = folderId;
    loading.value = true;
    error.value = null;
    try {
      const response = await folderApi.getChildren(folderId);
      selectedFolderChildren.value = {
        folders: response.data.data.children || [],
        files: response.data.data.files || [],
      };
    } catch (err: any) {
      error.value = err.message || "Failed to load folder contents";
    } finally {
      loading.value = false;
    }
  };

  const createFolder = async (name: string, parentId?: number) => {
    try {
      await folderApi.create(name, parentId);
      // Reload the tree
      await loadFolderTree();
      if (parentId) {
        await selectFolder(parentId);
      }
    } catch (err: any) {
      error.value = err.message || "Failed to create folder";
      throw err;
    }
  };

  const searchFoldersAndFiles = async (query: string) => {
    if (!query.trim()) {
      searchResults.value = null;
      return;
    }

    loading.value = true;
    error.value = null;
    try {
      const [folderResults, fileResults] = await Promise.all([
        folderApi.search(query),
        fileApi.search(query),
      ]);

      searchResults.value = {
        folders: folderResults.data.data || [],
        files: fileResults.data.data || [],
      };
    } catch (err: any) {
      error.value = err.message || "Failed to search";
    } finally {
      loading.value = false;
    }
  };

  const clearSearch = () => {
    searchResults.value = null;
  };

  const toggleFolderExpanded = (folderId: number) => {
    if (expandedFolders.value.has(folderId)) {
      expandedFolders.value.delete(folderId);
    } else {
      expandedFolders.value.add(folderId);
    }
  };

  const isFolderExpanded = (folderId: number) => {
    return expandedFolders.value.has(folderId);
  };

  return {
    // State
    folders,
    selectedFolderId,
    selectedFolderChildren,
    selectedFolder,
    loading,
    error,
    searchResults,
    expandedFolders,

    // Actions
    loadFolderTree,
    selectFolder,
    createFolder,
    searchFoldersAndFiles,
    clearSearch,
    toggleFolderExpanded,
    isFolderExpanded,
  };
});
