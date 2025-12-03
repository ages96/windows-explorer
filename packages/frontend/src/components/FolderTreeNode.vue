<template>
  <div class="folder-tree-node">
    <div
      class="folder-header"
      :class="{ selected: isSelected }"
      @click="handleFolderClick"
    >
      <span
        v-if="hasChildren"
        class="expand-icon"
        :class="{ expanded: isExpanded }"
      >
        ▶
      </span>
      <span v-else class="expand-icon placeholder"></span>
      <span class="folder-icon">📁</span>
      <span class="folder-name">{{ folder.name }}</span>
    </div>

    <ul v-if="isExpanded && hasChildren" class="folder-children">
      <li v-for="child in folder.children" :key="child.id">
        <FolderTreeNode :folder="child" />
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useExplorerStore } from "@/stores/explorer";
import type { Folder } from "@/stores/explorer";

interface Props {
  folder: Folder;
}

const props = defineProps<Props>();
const store = useExplorerStore();

const hasChildren = computed(() => {
  return props.folder.children && props.folder.children.length > 0;
});

const isExpanded = computed(() => {
  return store.isFolderExpanded(props.folder.id);
});

const isSelected = computed(() => {
  return store.selectedFolderId === props.folder.id;
});

const handleFolderClick = () => {
  store.toggleFolderExpanded(props.folder.id);
  store.selectFolder(props.folder.id);
};
</script>

<style scoped lang="scss">
.folder-tree-node {
  .folder-header {
    display: flex;
    align-items: center;
    padding: 6px 4px;
    cursor: pointer;
    border-radius: 4px;
    user-select: none;
    transition: background-color 0.2s;

    &:hover {
      background-color: #e0e0e0;
    }

    &.selected {
      background-color: #bbdefb;
      font-weight: 500;
    }

    .expand-icon {
      display: inline-block;
      width: 16px;
      text-align: center;
      transition: transform 0.2s;
      margin-right: 4px;

      &.expanded {
        transform: rotate(90deg);
      }

      &.placeholder {
        opacity: 0;
      }
    }

    .folder-icon {
      margin-right: 6px;
      font-size: 16px;
    }

    .folder-name {
      flex: 1;
      font-size: 14px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .folder-children {
    list-style: none;
    padding: 0;
    margin: 0;
    margin-left: 16px;
    border-left: 1px solid #e0e0e0;
    padding-left: 0;

    li {
      margin: 2px 0;
    }
  }
}
</style>
