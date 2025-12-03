<template>
  <div class="folder-tree">
    <div class="tree-header">
      <h2>📁 Folder Tree</h2>
      <button
        v-if="folders.length > 0"
        @click="handleExpandAll"
        class="btn-expand"
        title="Expand all folders"
      >
        ⊞ Expand All
      </button>
    </div>

    <div v-if="loading" class="loading">Loading folders...</div>
    <div v-else-if="error" class="error">{{ error }}</div>
    <div v-else-if="folders.length === 0" class="empty">No folders found</div>
    <ul v-else class="tree-list">
      <li v-for="folder in folders" :key="folder.id">
        <FolderTreeNode :folder="folder" />
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from "vue";
import { useExplorerStore } from "@/stores/explorer";
import FolderTreeNode from "./FolderTreeNode.vue";

const store = useExplorerStore();

const folders = computed(() => store.folders);
const loading = computed(() => store.loading);
const error = computed(() => store.error);

onMounted(() => {
  store.loadFolderTree();
});

const handleExpandAll = () => {
  const expandFolders = (folderList: typeof folders.value) => {
    for (const folder of folderList) {
      store.toggleFolderExpanded(folder.id);
      if (folder.children) {
        expandFolders(folder.children);
      }
    }
  };

  expandFolders(folders.value);
};
</script>

<style scoped lang="scss">
.folder-tree {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #fff;
  overflow: hidden;

  .tree-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    border-bottom: 1px solid #e0e0e0;

    h2 {
      margin: 0;
      font-size: 16px;
      color: #333;
    }

    .btn-expand {
      padding: 6px 12px;
      background-color: #f5f5f5;
      border: 1px solid #d0d0d0;
      border-radius: 4px;
      cursor: pointer;
      font-size: 12px;
      transition: all 0.2s;

      &:hover {
        background-color: #e0e0e0;
        border-color: #2196f3;
      }

      &:active {
        background-color: #c8e6c9;
      }
    }
  }

  .loading,
  .error,
  .empty {
    padding: 16px;
    text-align: center;
    color: #999;
  }

  .error {
    color: #d32f2f;
    background-color: #ffebee;
  }

  .tree-list {
    flex: 1;
    list-style: none;
    padding: 0;
    margin: 0;
    overflow-y: auto;
    overflow-x: hidden;

    &::-webkit-scrollbar {
      width: 8px;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }

    &::-webkit-scrollbar-thumb {
      background: #ddd;
      border-radius: 4px;

      &:hover {
        background: #999;
      }
    }

    li {
      margin: 0;
      padding: 0;
      list-style: none;
    }
  }
}
</style>
