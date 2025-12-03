import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createPinia } from "pinia";
import FolderTreeNode from "@/components/FolderTreeNode.vue";
import type { Folder } from "@/stores/explorer";

describe("FolderTreeNode.vue", () => {
  const createComponent = (folder: Folder) => {
    return mount(FolderTreeNode, {
      props: { folder },
      global: {
        plugins: [createPinia()],
      },
    });
  };

  it("renders folder name", () => {
    const folder: Folder = {
      id: 1,
      name: "Test Folder",
      parentId: null,
      children: [],
    };

    const wrapper = createComponent(folder);
    expect(wrapper.text()).toContain("Test Folder");
  });

  it("shows expand icon when folder has children", () => {
    const folder: Folder = {
      id: 1,
      name: "Parent Folder",
      parentId: null,
      children: [
        {
          id: 2,
          name: "Child Folder",
          parentId: 1,
        },
      ],
    };

    const wrapper = createComponent(folder);
    const expandIcon = wrapper.find(".expand-icon");
    expect(expandIcon.exists()).toBe(true);
  });

  it("hides expand icon when folder has no children", () => {
    const folder: Folder = {
      id: 1,
      name: "Leaf Folder",
      parentId: null,
      children: [],
    };

    const wrapper = createComponent(folder);
    const placeholder = wrapper.find(".expand-icon.placeholder");
    expect(placeholder.exists()).toBe(true);
  });
});
