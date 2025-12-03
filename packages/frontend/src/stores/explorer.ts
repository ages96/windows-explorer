import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { folderApi, fileApi } from "@/api/client";

export interface Folder {
  id: number;
  name: string;
  parentId: number | null;
  children?: Folder[];
  files?: File[];
  createdAt?: string;
}

export interface File {
  id: number;
  name: string;
  folderId: number;
  size: number;
  mimeType: string;
  createdAt: string;
}

export interface BreadcrumbItem {
  id: number | null;
  name: string;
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
  const navigationHistory = ref<number[]>([]);
  const historyIndex = ref(-1);

  // Computed
  const selectedFolder = computed(() => {
    if (!selectedFolderId.value) return null;
    return findFolderById(folders.value, selectedFolderId.value);
  });

  const breadcrumbs = computed(() => {
    const items: BreadcrumbItem[] = [{ id: null, name: "Root" }];

    if (!selectedFolder.value) return items;

    const buildPath = (folder: Folder | undefined): string[] => {
      if (!folder) return [];
      const path: string[] = [folder.name];
      // Start from the folder's parentId (may be null) and walk up
      let parentId: number | null = folder.parentId ?? null;

      while (parentId !== null) {
        const current = findFolderById(folders.value, parentId);
        if (!current) break;
        path.unshift(current.name);
        parentId = current.parentId ?? null;
      }

      return path;
    };

    const path = buildPath(selectedFolder.value);
    let currentId: number | null = null;

    // Find IDs for breadcrumb items
    for (const name of path) {
      const folder = folders.value.find(
        (f) => f.name === name && f.parentId === currentId
      );
      if (folder) {
        items.push({ id: folder.id, name: folder.name });
        currentId = folder.id;
      }
    }

    return items;
  });

  const canGoBack = computed(() => historyIndex.value > 0);
  const canGoForward = computed(
    () => historyIndex.value < navigationHistory.value.length - 1
  );

  // Helper function to find folder by ID recursively
  const findFolderById = (
    folderList: Folder[],
    id: number | null
  ): Folder | undefined => {
    if (id === null) return undefined;

    for (const folder of folderList) {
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
    // Update navigation history
    if (selectedFolderId.value !== folderId) {
      // Remove any forward history if we're navigating to a new folder
      navigationHistory.value = navigationHistory.value.slice(0, historyIndex.value + 1);
      navigationHistory.value.push(folderId);
      historyIndex.value = navigationHistory.value.length - 1;
    }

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

  const goBack = async () => {
    if (canGoBack.value) {
      historyIndex.value--;
      const folderId = navigationHistory.value[historyIndex.value];
      await selectFolder(folderId);
    }
  };

  const goForward = async () => {
    if (canGoForward.value) {
      historyIndex.value++;
      const folderId = navigationHistory.value[historyIndex.value];
      await selectFolder(folderId);
    }
  };

  const goToRoot = async () => {
    const rootFolders = folders.value.filter((f) => f.parentId === null);
    if (rootFolders.length > 0) {
      await selectFolder(rootFolders[0].id);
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

  const expandToFolder = (folderId: number) => {
    // Expand all parent folders
    let current = findFolderById(folders.value, folderId);
    while (current) {
      expandedFolders.value.add(current.id);
      current = findFolderById(folders.value, current.parentId || 0);
    }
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
    breadcrumbs,
    navigationHistory,
    canGoBack,
    canGoForward,

    // Actions
    loadFolderTree,
    selectFolder,
    createFolder,
    searchFoldersAndFiles,
    clearSearch,
    toggleFolderExpanded,
    isFolderExpanded,
    expandToFolder,
    goBack,
    goForward,
    goToRoot,
  };
});
