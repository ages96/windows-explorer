<template>
  <header class="app-header">
    <div class="header-content">
      <h1 class="app-title">📁 Windows Explorer</h1>
      <div class="search-box">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search folders and files..."
          @keyup.enter="handleSearch"
          @input="handleSearchInput"
        />
        <button v-if="searchQuery" @click="handleClearSearch" class="btn-clear">
          ✕
        </button>
      </div>
    </div>

    <!-- Search Results -->
    <div v-if="searchResults" class="search-results">
      <div v-if="searchResults.folders.length > 0" class="results-section">
        <h4>📁 Folders ({{ searchResults.folders.length }})</h4>
        <ul class="results-list">
          <li
            v-for="folder in searchResults.folders"
            :key="`folder-${folder.id}`"
            @click="handleSelectFolderResult(folder.id)"
          >
            {{ folder.name }}
          </li>
        </ul>
      </div>

      <div v-if="searchResults.files.length > 0" class="results-section">
        <h4>📄 Files ({{ searchResults.files.length }})</h4>
        <ul class="results-list">
          <li
            v-for="file in searchResults.files"
            :key="`file-${file.id}`"
            @click="handleSelectFileResult(file.folderId)"
          >
            {{ file.name }}
          </li>
        </ul>
      </div>

      <div
        v-if="searchResults.folders.length === 0 && searchResults.files.length === 0"
        class="no-results"
      >
        No results found
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { useExplorerStore } from "@/stores/explorer";

const store = useExplorerStore();
const searchQuery = ref("");
const searchResults = computed(() => store.searchResults);

let searchTimeout: ReturnType<typeof setTimeout>;

const handleSearchInput = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    if (searchQuery.value.length >= 2) {
      store.searchFoldersAndFiles(searchQuery.value);
    }
  }, 300);
};

const handleSearch = async () => {
  if (searchQuery.value.length >= 2) {
    await store.searchFoldersAndFiles(searchQuery.value);
  }
};

const handleClearSearch = () => {
  searchQuery.value = "";
  store.clearSearch();
};

const handleSelectFolderResult = (folderId: number) => {
  store.expandToFolder(folderId);
  store.selectFolder(folderId);
  handleClearSearch();
};

const handleSelectFileResult = (folderId: number) => {
  store.expandToFolder(folderId);
  store.selectFolder(folderId);
  handleClearSearch();
};
</script>

<style scoped lang="scss">
.app-header {
  background-color: #2196f3;
  color: white;
  padding: 12px 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;

    .app-title {
      margin: 0;
      font-size: 22px;
      font-weight: 600;
    }

    .search-box {
      display: flex;
      flex: 1;
      max-width: 400px;
      background-color: rgba(255, 255, 255, 0.95);
      border-radius: 4px;
      padding: 2px;
      gap: 4px;

      input {
        flex: 1;
        border: none;
        padding: 8px 12px;
        font-size: 14px;
        outline: none;
        background-color: transparent;

        &::placeholder {
          color: #999;
        }
      }

      .btn-clear {
        padding: 4px 8px;
        background: none;
        border: none;
        color: #666;
        cursor: pointer;
        font-size: 14px;
        transition: color 0.2s;

        &:hover {
          color: #333;
        }
      }
    }
  }

  .search-results {
    margin-top: 12px;
    max-height: 300px;
    overflow-y: auto;
    background-color: rgba(255, 255, 255, 0.95);
    border-radius: 4px;
    color: #333;

    .results-section {
      padding: 8px 12px;
      border-bottom: 1px solid #e0e0e0;

      &:last-child {
        border-bottom: none;
      }

      h4 {
        margin: 0 0 6px 0;
        font-size: 12px;
        color: #666;
        font-weight: 600;
      }

      .results-list {
        list-style: none;
        padding: 0;
        margin: 0;

        li {
          padding: 6px 8px;
          font-size: 13px;
          cursor: pointer;
          border-radius: 2px;
          transition: background-color 0.2s;

          &:hover {
            background-color: #f0f0f0;
          }
        }
      }
    }

    .no-results {
      padding: 12px;
      text-align: center;
      font-size: 13px;
      color: #999;
    }
  }
}
</style>
