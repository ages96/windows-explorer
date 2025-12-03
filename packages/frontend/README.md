# Windows Explorer Frontend

A modern, responsive web interface built with Vue 3, Composition API, and TypeScript.

## Features

- ✅ Two-panel layout (folder tree + file/subfolder listing)
- ✅ Collapsible/expandable folder tree
- ✅ Real-time folder navigation
- ✅ File display with metadata
- ✅ Search functionality
- ✅ Responsive design (desktop and mobile)
- ✅ Dark mode support (extensible)

## Architecture

The frontend uses a modern, component-based architecture with state management:

```
┌─────────────────────┐
│   App Component      │  ← Root component
└──────────┬──────────┘
           │
    ┌──────┴──────┐
    │             │
┌───▼────┐    ┌──▼──────┐
│ Header │    │ Content  │
└────────┘    └──┬───────┘
               │
        ┌──────┴──────┐
        │             │
    ┌───▼────────┐ ┌─▼─────────────┐
    │ FolderTree │ │ FolderContent │
    └────────────┘ └───────────────┘
```

## State Management

Using **Pinia** store for centralized state:

```typescript
explorer.ts
├── State
│   ├── folders (folder tree)
│   ├── selectedFolderId
│   ├── selectedFolderChildren
│   ├── searchResults
│   └── expandedFolders
└── Actions
    ├── loadFolderTree()
    ├── selectFolder()
    ├── searchFoldersAndFiles()
    └── toggleFolderExpanded()
```

## Components

### Header.vue

Search bar and app title.

**Features:**
- Search input with debouncing
- Search results preview
- Clear search button

### FolderTree.vue

Left panel displaying the complete folder hierarchy.

**Features:**
- Recursive folder rendering
- Expandable/collapsible folders
- Visual hierarchy with indentation
- Folder icons

### FolderTreeNode.vue

Individual folder node component.

**Features:**
- Clickable folder selection
- Expand/collapse toggle
- Active state indication
- Children count

### FolderContent.vue

Right panel displaying selected folder contents.

**Features:**
- Subfolder grid view
- File grid view
- File metadata display
- File icons based on mime type
- Empty state handling
- Refresh button

## Composition API Usage

The frontend uses Vue 3 Composition API for better code organization:

```typescript
// Example: Using computed and reactive
const selectedFolder = computed(() => store.selectedFolder);
const handleSelectFolder = (id: number) => {
  store.selectFolder(id);
};
```

**Benefits:**
- Better code organization
- Reusable logic (composables)
- Type safety with TypeScript
- Easier testing
- Better performance

## Setup & Installation

### Prerequisites

- Node.js 18+
- Bun runtime
- Backend API running at `http://localhost:3000`

### Installation

1. Install dependencies:

```bash
bun install
```

2. Start development server:

```bash
bun run dev
```

The application will start at `http://localhost:5173`

## Running

### Development

```bash
bun run dev
```

### Production Build

```bash
bun run build
```

### Preview Build

```bash
bun run preview
```

## Project Structure

```
src/
├── api/                 ← API client
│   └── client.ts
├── components/          ← Vue components
│   ├── Header.vue
│   ├── FolderTree.vue
│   ├── FolderTreeNode.vue
│   └── FolderContent.vue
├── stores/              ← Pinia stores
│   └── explorer.ts
├── utils/               ← Utility functions
│   └── helpers.ts
├── App.vue              ← Root component
└── main.ts              ← Application entry point

index.html              ← HTML template
vite.config.ts          ← Vite configuration
tsconfig.json           ← TypeScript configuration
```

## API Integration

The frontend communicates with the backend via RESTful API:

### API Client (`api/client.ts`)

```typescript
export const folderApi = {
  getTree: () => api.get("/folders"),
  getChildren: (folderId: number) => api.get(`/folders/${folderId}/children`),
  create: (name: string, parentId?: number) => api.post("/folders", { name, parentId }),
  search: (query: string) => api.get("/folders/search", { params: { q: query } }),
};
```

### Request/Response Flow

```
Component → Store (Pinia) → API Client → Backend
Backend → API Client → Store → Component → Re-render
```

## Styling

The frontend uses **SCSS** for styling with:

- ✅ Component-scoped styles
- ✅ CSS Grid for layouts
- ✅ Flexbox for alignment
- ✅ CSS Variables for theming
- ✅ Responsive breakpoints

### Color Palette

- **Primary**: #2196F3 (Blue)
- **Accent**: #1976D2 (Dark Blue)
- **Background**: #f5f5f5 (Light Gray)
- **Border**: #e0e0e0 (Gray)
- **Text**: #333 (Dark Gray)
- **Error**: #d32f2f (Red)

### Responsive Design

- **Desktop**: Two-column layout (30% / 70%)
- **Mobile**: Stacked layout (50% / 50%) at 768px breakpoint

## Performance

### Optimizations

1. **Component-level**: Reactive only when needed
2. **Store**: Efficient Pinia store with computed properties
3. **Debouncing**: Search input debounced by 300ms
4. **Lazy Loading**: Folders loaded on demand
5. **Virtual Scrolling**: Ready for large datasets

### Bundle Size

- Vue 3: ~33KB
- Pinia: ~2KB
- Axios: ~6KB
- Total: ~40KB (gzipped)

## Utility Functions

Located in `utils/helpers.ts`:

```typescript
formatFileSize(bytes)      // Convert bytes to readable format
getFileIcon(mimeType)      // Get emoji icon based on file type
truncateString(str)        // Truncate long strings
debounce(fn, delay)        // Debounce function
formatDate(date)           // Format date string
isMobileDevice()           // Detect mobile device
```

## Error Handling

- ✅ API error messages displayed to user
- ✅ Loading states for async operations
- ✅ Empty state messages
- ✅ Validation on user input
- ✅ Graceful fallbacks

## Testing

### Unit Tests

```bash
bun test
```

### Test Coverage Areas

- Component rendering
- Store actions
- API client integration
- Utility functions
- Error handling

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Future Enhancements

- [ ] Dark mode toggle
- [ ] Keyboard shortcuts (arrow keys, Enter, etc.)
- [ ] Drag and drop support
- [ ] Context menus
- [ ] Batch operations
- [ ] Advanced search filters
- [ ] File preview
- [ ] Upload functionality
- [ ] Authentication
- [ ] Multi-user support

## Best Practices Applied

### Code Quality

- ✅ TypeScript for type safety
- ✅ Composition API for better organization
- ✅ Reusable composables
- ✅ Consistent naming conventions
- ✅ No prop drilling (using store)

### Performance

- ✅ Computed properties for derived state
- ✅ Efficient re-renders
- ✅ Debounced search input
- ✅ Lazy loading of content

### Accessibility

- ✅ Semantic HTML
- ✅ Keyboard navigation ready
- ✅ ARIA labels (can be added)
- ✅ Color contrast compliance
- ✅ Focus management

### UX/UI

- ✅ Responsive design
- ✅ Clear visual hierarchy
- ✅ Intuitive interactions
- ✅ Smooth animations
- ✅ Loading states
- ✅ Error messages

## Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| vue | ^3.3.13 | UI framework |
| pinia | ^2.1.6 | State management |
| axios | ^1.6.5 | HTTP client |
| vite | ^5.0.8 | Build tool |
| typescript | ^5.3.3 | Type safety |
| sass | ^1.69.5 | CSS preprocessor |

## Environment Configuration

Backend API URL is configured in `vite.config.ts`:

```typescript
server: {
  proxy: {
    "/api": {
      target: "http://localhost:3000",
      changeOrigin: true,
    },
  },
}
```

## Troubleshooting

### API Connection Issues

If you see "Failed to load folders" error:

1. Ensure backend is running: `http://localhost:3000/health`
2. Check backend logs for errors
3. Verify CORS is enabled
4. Check network tab in browser DevTools

### Build Issues

```bash
# Clear build cache
rm -rf node_modules dist
bun install
bun run build
```

### Performance Issues

1. Check browser DevTools Performance tab
2. Look for unnecessary re-renders in Vue DevTools
3. Check network requests in DevTools

## Development Workflow

1. Start backend: `cd packages/backend && bun run dev`
2. Start frontend: `cd packages/frontend && bun run dev`
3. Open `http://localhost:5173` in browser
4. Make changes and see live updates

## Contributing

- Follow the existing code style
- Use TypeScript for type safety
- Add tests for new features
- Update documentation

## License

MIT

---

Built with ❤️ using Vue 3 and modern web technologies
