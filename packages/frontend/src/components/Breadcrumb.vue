<template>
  <nav class="breadcrumb-nav">
    <div class="nav-buttons">
      <button
        @click="handleBack"
        :disabled="!canGoBack"
        class="btn-nav"
        title="Go back"
      >
        ← Back
      </button>
      <button
        @click="handleForward"
        :disabled="!canGoForward"
        class="btn-nav"
        title="Go forward"
      >
        Forward →
      </button>
      <button @click="handleHome" class="btn-nav" title="Go to root">
        🏠 Home
      </button>
    </div>

    <div class="breadcrumb-path">
      <span
        v-for="(item, index) in breadcrumbs"
        :key="index"
        class="breadcrumb-item"
      >
        <button
          v-if="item.id !== null"
          @click="handleSelectBreadcrumb(item.id)"
          class="breadcrumb-link"
        >
          {{ item.name }}
        </button>
        <span v-else class="breadcrumb-link">{{ item.name }}</span>

        <span v-if="index < breadcrumbs.length - 1" class="separator">/</span>
      </span>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useExplorerStore } from "@/stores/explorer";

const store = useExplorerStore();

const breadcrumbs = computed(() => store.breadcrumbs);
const canGoBack = computed(() => store.canGoBack);
const canGoForward = computed(() => store.canGoForward);

const handleBack = () => {
  store.goBack();
};

const handleForward = () => {
  store.goForward();
};

const handleHome = () => {
  store.goToRoot();
};

const handleSelectBreadcrumb = (folderId: number) => {
  store.selectFolder(folderId);
};
</script>

<style scoped lang="scss">
.breadcrumb-nav {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
  background-color: #f9f9f9;
  border-bottom: 1px solid #e0e0e0;

  .nav-buttons {
    display: flex;
    gap: 6px;

    .btn-nav {
      padding: 6px 12px;
      background-color: #fff;
      border: 1px solid #d0d0d0;
      border-radius: 4px;
      cursor: pointer;
      font-size: 13px;
      transition: all 0.2s;

      &:hover:not(:disabled) {
        background-color: #f0f0f0;
        border-color: #2196f3;
      }

      &:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }

      &:active:not(:disabled) {
        background-color: #e8f5e9;
      }
    }
  }

  .breadcrumb-path {
    display: flex;
    align-items: center;
    gap: 4px;
    flex: 1;
    overflow-x: auto;
    white-space: nowrap;

    &::-webkit-scrollbar {
      height: 4px;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }

    &::-webkit-scrollbar-thumb {
      background: #ddd;
      border-radius: 2px;

      &:hover {
        background: #999;
      }
    }

    .breadcrumb-item {
      display: inline-flex;
      align-items: center;
      gap: 4px;

      .breadcrumb-link {
        padding: 4px 8px;
        background: none;
        border: none;
        color: #2196f3;
        cursor: pointer;
        font-size: 13px;
        border-radius: 3px;
        transition: all 0.2s;

        &:hover {
          background-color: #e3f2fd;
        }

        &:active {
          background-color: #bbdefb;
        }
      }

      .separator {
        color: #999;
        margin: 0 2px;
      }
    }
  }
}
</style>
