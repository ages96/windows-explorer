<template>
  <div id="app" class="app">
    <Header />
    <Breadcrumb />
    <div class="main-content">
      <div class="panel panel-left">
        <FolderTree />
      </div>
      <div class="panel panel-right">
        <FolderContent />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Header from "@/components/Header.vue";
import Breadcrumb from "@/components/Breadcrumb.vue";
import FolderTree from "@/components/FolderTree.vue";
import FolderContent from "@/components/FolderContent.vue";
</script>

<style lang="scss">
* {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen",
    "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue",
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

#app {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.main-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.panel {
  display: flex;
  overflow: hidden;

  &.panel-left {
    flex: 0 0 30%;
    border-right: 1px solid #e0e0e0;
  }

  &.panel-right {
    flex: 1;
  }
}

@media (max-width: 768px) {
  .main-content {
    flex-direction: column;
  }

  .panel {
    &.panel-left {
      flex: 0 0 50%;
      border-right: none;
      border-bottom: 1px solid #e0e0e0;
    }

    &.panel-right {
      flex: 1;
    }
  }
}
</style>
