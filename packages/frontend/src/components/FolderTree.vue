<template>
  <div class="folder-tree">
    <div v-if="loading" class="loading">Loading...</div>
    <div v-else-if="error" class="error">{{ error }}</div>
    <ul v-else class="folder-list">
      <li v-for="folder in folders" :key="folder.id" class="folder-item">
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
</script>

<style scoped lang="scss">
.folder-tree {
  height: 100%;
  overflow-y: auto;
  padding: 8px;
  background-color: #f5f5f5;

  .loading,
  .error {
    padding: 16px;
    text-align: center;
  }

  .error {
    color: #d32f2f;
    background-color: #ffebee;
    border-radius: 4px;
  }

  .folder-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .folder-item {
    margin: 2px 0;
  }
}
</style>
