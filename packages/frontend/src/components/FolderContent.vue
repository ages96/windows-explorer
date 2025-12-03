<template>
  <div class="folder-content">
    <div v-if="!selectedFolderId" class="empty-state">
      <p>📂 Select a folder to view its contents</p>
    </div>
    <div v-else>
      <div class="content-header">
        <nav
            class="content-breadcrumb"
            aria-label="breadcrumb"
            :title="fullPath"
          >
            <div class="crumb-row">
              <span
                v-for="(item, idx) in breadcrumbs"
                :key="`crumb-${item.id ?? 'root'}-${idx}`"
                class="crumb"
              >
                <button
                  class="crumb-btn"
                  @click="handleBreadcrumbClick(item.id)"
                  :aria-current="idx === breadcrumbs.length - 1 ? 'page' : undefined"
                >
                  {{ item.name }}
                </button>
                <span v-if="idx < breadcrumbs.length - 1" class="sep">/</span>
              </span>
            </div>
            <div class="crumb-full" v-if="fullPath">{{ fullPath }}</div>
          </nav>

        <button @click="handleRefresh" class="btn-refresh" :disabled="loading">
          🔄 Refresh
        </button>
      </div>

      <div v-if="loading" class="loading">Loading...</div>
      <div v-else-if="error" class="error">{{ error }}</div>
      <div v-else class="content-list">
        <!-- Subfolders -->
        <div v-if="subfolders && subfolders.length > 0" class="section">
          <h3>📁 Subfolders ({{ subfolders.length }})</h3>
          <div class="items-grid">
            <div
              v-for="folder in subfolders"
              :key="folder.id"
              class="item folder-item"
              @click="handleSelectSubfolder(folder.id)"
              :title="folder.name"
            >
              <div class="item-icon">📁</div>
              <div class="item-name">{{ truncateString(folder.name) }}</div>
            </div>
          </div>
        </div>

        <!-- Files -->
        <div v-if="files && files.length > 0" class="section">
          <h3>📄 Files ({{ files.length }})</h3>
          <div class="items-grid">
            <div
              v-for="file in files"
              :key="file.id"
              class="item file-item"
              :title="`${file.name} (${formatFileSize(file.size)})`"
            >
              <div class="item-icon">{{ getFileIcon(file.mimeType) }}</div>
              <div class="item-name">{{ truncateString(file.name) }}</div>
              <div class="item-size">{{ formatFileSize(file.size) }}</div>
            </div>
          </div>
        </div>

        <!-- Empty state -->
        <div v-if="isEmpty" class="empty-state">
          <p>📭 This folder is empty</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">

import { computed } from "vue";
import { useExplorerStore } from "@/stores/explorer";
import {
  formatFileSize,
  getFileIcon,
  truncateString,
} from "@/utils/helpers";
import type { Folder, File } from "@/stores/explorer";

const store = useExplorerStore();

const selectedFolderId = computed(() => store.selectedFolderId);
const selectedFolder = computed(() => store.selectedFolder);
const selectedFolderChildren = computed(() => store.selectedFolderChildren);
const loading = computed(() => store.loading);
const error = computed(() => store.error);

const subfolders = computed(() => {
  return selectedFolderChildren.value?.folders || [];
});

const files = computed(() => {
  return selectedFolderChildren.value?.files || [];
});

const isEmpty = computed(() => {
  return subfolders.value.length === 0 && files.value.length === 0;
});

const handleSelectSubfolder = (folderId: number) => {
  store.selectFolder(folderId);
};

const breadcrumbs = computed(() => store.breadcrumbs);

const fullPath = computed(() => {
  if (!breadcrumbs.value || breadcrumbs.value.length === 0) return "";
  return breadcrumbs.value.map((b) => b.name).join(" / ");
});

const handleBreadcrumbClick = async (id: number | null) => {
  if (id === null) {
    await store.goToRoot();
    return;
  }

  await store.selectFolder(id);
};

const handleRefresh = () => {
  if (selectedFolderId.value) {
    store.selectFolder(selectedFolderId.value);
  }
};
</script>

<style scoped lang="scss">
.folder-content {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #fff;
  border-left: 1px solid #e0e0e0;

  .empty-state {
    align-items: center;
    justify-content: center;
    height: 100%;
    color: #999;
    font-size: 16px;
  }

  .content-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px;
    border-bottom: 1px solid #e0e0e0;

    h2 {
      margin: 0;
      font-size: 18px;
      color: #333;
    }

    .btn-refresh {
      padding: 8px 16px;
      background-color: #2196f3;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
      transition: background-color 0.2s;

      &:hover:not(:disabled) {
        background-color: #1976d2;
      }

      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
    }
  }

  .loading,
  .error {
    padding: 16px;
    text-align: center;
  }

  .error {
    color: #d32f2f;
    background-color: #ffebee;
  }

  .content-list {
    flex: 1;
    overflow-y: auto;
    padding: 16px;

    .section {
      margin-bottom: 24px;

      h3 {
        margin: 0 0 12px 0;
        font-size: 14px;
        color: #666;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }
    }

    .items-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
      gap: 12px;

      .item {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 12px;
        border-radius: 6px;
        border: 1px solid #e0e0e0;
        background-color: #fafafa;
        cursor: pointer;
        transition: all 0.2s;
        text-align: center;

        &:hover {
          background-color: #f0f0f0;
          border-color: #2196f3;
          transform: translateY(-2px);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        &.folder-item {
          &:active {
            background-color: #e3f2fd;
          }
        }

        .item-icon {
          font-size: 32px;
          margin-bottom: 8px;
        }

        .item-name {
          font-size: 12px;
          color: #333;
          font-weight: 500;
          word-break: break-word;
          overflow: hidden;
          text-overflow: ellipsis;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          max-height: 2.4em;
        }

        .item-size {
          font-size: 11px;
          color: #999;
          margin-top: 4px;
        }
      }
    }
  }
}
</style>
