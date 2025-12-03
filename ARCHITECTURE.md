# Architecture Overview

This document describes the architectural patterns and design decisions used in the Windows Explorer application.

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Browser                           │
│                     (Windows Explorer UI)                        │
└────────────┬─────────────────────────────────────────────────────┘
             │ HTTP/HTTPS
             │ REST API
             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Nginx Reverse Proxy                           │
│               (Load balancing, SSL termination)                  │
└────────────┬─────────────────────────────────────────────────────┘
             │
    ┌────────┴────────┐
    │                 │
    ▼                 ▼
┌─────────────┐  ┌──────────────────┐
│ Frontend    │  │     Backend      │
│ (Vue 3)     │  │     (Elysia)     │
└─────────────┘  └────────┬─────────┘
                           │
                           ▼
                 ┌────────────────────┐
                 │  Application Cache │
                 │    (Optional)      │
                 └────────────────────┘
                           │
                           ▼
                 ┌────────────────────┐
                 │   MySQL Database   │
                 │   (Hierarchical    │
                 │    Folder Data)    │
                 └────────────────────┘
```

## Frontend Architecture

### Component Structure

```
App
├── Header (Navigation)
├── Breadcrumb (History)
└── Main Content
    ├── FolderTree (Left Panel)
    │   └── FolderTreeNode (Recursive)
    └── FolderContent (Right Panel)
```

### State Management (Pinia Store)

```typescript
explorer.ts (Pinia Store)
├── State
│   ├── folders (Folder Tree)
│   ├── selectedFolderId
│   ├── selectedFolderChildren
│   ├── searchResults
│   ├── expandedFolders
│   └── navigationHistory
└── Actions
    ├── loadFolderTree()
    ├── selectFolder()
    ├── searchFoldersAndFiles()
    └── navigationControl()
```

### Data Flow

```
User Interaction
       │
       ▼
Component Method
       │
       ▼
Store Action
       │
       ▼
API Client
       │
       ▼
HTTP Request
       │
       ▼
Backend Endpoint
```

### Composition API Usage

Each component uses Vue 3 Composition API:

```typescript
// Reactive state
const folders = ref<Folder[]>([]);

// Computed properties
const selectedFolder = computed(() => {
  return findFolderById(folders.value, selectedFolderId.value);
});

// Lifecycle hooks
onMounted(() => {
  store.loadFolderTree();
});
```

**Benefits:**
- Better code organization
- Reusable logic
- Type safety with TypeScript
- Better performance
- Easier testing

## Backend Architecture (Hexagonal/Clean)

### Layered Structure

```
┌────────────────────────────────────────┐
│      Interface Layer (routes/)         │ ← HTTP Handlers
│  ┌────────────────────────────────────┐│
│  │ folderRoutes    fileRoutes          ││
│  └────────────────────────────────────┘│
└────────────┬─────────────────────────────┘
             │ Depends on
             ▼
┌────────────────────────────────────────┐
│    Application Layer (services/)        │ ← Business Logic
│  ┌────────────────────────────────────┐│
│  │ FolderService    FileService        ││
│  └────────────────────────────────────┘│
└────────────┬─────────────────────────────┘
             │ Depends on
             ▼
┌────────────────────────────────────────┐
│      Domain Layer (domain/)             │ ← Data Models
│  ┌────────────────────────────────────┐│
│  │ Schemas and Validation              ││
│  └────────────────────────────────────┘│
└────────────┬─────────────────────────────┘
             │ Depends on
             ▼
┌────────────────────────────────────────┐
│ Infrastructure Layer (infrastructure/)  │ ← Data Access
│  ┌────────────────────────────────────┐│
│  │ FolderRepository FileRepository     ││
│  └────────────────────────────────────┘│
└────────────┬─────────────────────────────┘
             │ Uses
             ▼
┌────────────────────────────────────────┐
│      Database Layer (Prisma)            │ ← ORM
│  ┌────────────────────────────────────┐│
│  │ Prisma Client                       ││
│  └────────────────────────────────────┘│
└────────────┬─────────────────────────────┘
             │ Connects to
             ▼
┌────────────────────────────────────────┐
│         MySQL Database                  │
└────────────────────────────────────────┘
```

### Layer Responsibilities

#### Interface Layer (routes.ts)
- HTTP request/response handling
- Input validation with Zod
- Error handling and response formatting
- Endpoint definition

```typescript
export const folderRoutes = new Elysia({ prefix: "/api/v1/folders" })
  .get("/", async () => {
    const data = await folderService.getFolderTree();
    return { success: true, data };
  })
```

#### Application Layer (services.ts)
- Business logic implementation
- Data validation and processing
- Service orchestration
- Error handling

```typescript
async createFolder(name: string, parentId?: number) {
  if (!isValidFolderName(name)) {
    throw new ValidationError("Invalid folder name");
  }
  return folderRepository.createFolder(name, parentId);
}
```

#### Domain Layer (domain/schemas.ts)
- Data model definitions
- Validation schemas (Zod)
- Type definitions
- Business rules

```typescript
export const FolderWithChildrenSchema = z.object({
  id: z.number(),
  name: z.string(),
  children: z.array(FolderWithChildrenSchema),
  files: z.array(FileResponseSchema),
});
```

#### Infrastructure Layer (infrastructure/repositories.ts)
- Database queries
- Data persistence
- Repository pattern implementation
- Query optimization

```typescript
async getFolderById(id: number): Promise<Folder | null> {
  return prisma.folder.findUnique({
    where: { id },
  });
}
```

#### Database Layer (database/)
- Connection management
- Database configuration
- Seed data

```typescript
export async function connectDatabase() {
  await prisma.$connect();
  console.log("✓ Database connected");
}
```

## Design Patterns

### 1. Repository Pattern

Abstracts data access logic:

```typescript
class FolderRepository {
  async getFolderById(id: number) { }
  async createFolder(name: string, parentId?: number) { }
  async searchFolders(query: string) { }
}
```

**Benefits:**
- Testable
- Decoupled from ORM
- Reusable across services

### 2. Service Layer Pattern

Encapsulates business logic:

```typescript
class FolderService {
  constructor(private folderRepository: FolderRepository) {}
  
  async createFolder(name: string, parentId?: number) {
    if (!isValidFolderName(name)) {
      throw new ValidationError("Invalid name");
    }
    return this.folderRepository.createFolder(name, parentId);
  }
}
```

**Benefits:**
- Centralized business logic
- Easy to test
- Reusable across endpoints

### 3. Dependency Injection

Services depend on abstractions:

```typescript
// Bad: Direct dependency
class FolderService {
  private repo = new FolderRepository();
}

// Good: Injected dependency
class FolderService {
  constructor(private folderRepository: FolderRepository) {}
}
```

### 4. Observer Pattern (Vue Reactivity)

State changes trigger reactions:

```typescript
// Store
const selectedFolderId = ref<number | null>(null);

// Component
const selectedFolder = computed(() => {
  return findFolderById(folders.value, selectedFolderId.value);
});

// When selectedFolderId changes, selectedFolder automatically updates
```

## SOLID Principles

### Single Responsibility Principle

Each class has one reason to change:

- `FolderRepository`: Only manages folder data access
- `FolderService`: Only handles folder business logic
- `FolderTreeNode`: Only renders a folder node

### Open/Closed Principle

Open for extension, closed for modification:

```typescript
// Add new validation without modifying existing code
const isValidSpecialFolder = (name: string): boolean => {
  return isValidFolderName(name) && !specialFolderNames.includes(name);
};
```

### Liskov Substitution Principle

Subtypes are substitutable:

```typescript
class UserFolderRepository extends FolderRepository {
  // Can be used anywhere FolderRepository is expected
}
```

### Interface Segregation Principle

Clients depend on specific interfaces:

```typescript
interface IFolderRead {
  getFolderById(id: number): Promise<Folder>;
  getFolderTree(): Promise<Folder[]>;
}

interface IFolderWrite {
  createFolder(name: string): Promise<Folder>;
  deleteFolder(id: number): Promise<void>;
}
```

### Dependency Inversion Principle

Depend on abstractions, not concretions:

```typescript
// Depend on interface, not concrete class
class FolderService {
  constructor(private repo: IFolderRepository) {}
}
```

## Database Schema

### Entity Relationship Diagram

```
┌─────────────┐           ┌─────────────┐
│   Folder    │           │    File     │
├─────────────┤           ├─────────────┤
│ id (PK)     │───◄───────│ id (PK)     │
│ name        │  1    ∞   │ name        │
│ parentId(FK)│           │ folderId(FK)│
│ createdAt   │           │ size        │
│ updatedAt   │           │ mimeType    │
└─────────────┘           │ createdAt   │
       │                  │ updatedAt   │
       │ (self-reference) └─────────────┘
       └──────────────────┘
```

### Indexing Strategy

- `Folder.parentId`: For tree traversal queries
- `Folder.name`: Full-text index for search
- `File.folderId`: For file retrieval
- `File.name`: Full-text index for search

## Data Flow Examples

### Example 1: Load Folder Tree

```
1. User loads application
   │
2. Frontend: onMounted()
   │
3. Store: loadFolderTree()
   │
4. API Client: folderApi.getTree()
   │
5. HTTP GET /api/v1/folders
   │
6. Backend: folderRoutes
   │
7. Service: folderService.getFolderTree()
   │
8. Repository: folderRepository.getAllFoldersHierarchy()
   │
9. Prisma: Query database
   │
10. MySQL: Execute query
    │
11. Return hierarchical data
    │
12. Frontend: Update store.folders
    │
13. Component: Re-render with new data
```

### Example 2: Search Folders

```
1. User types in search box
   │
2. Frontend: debounce(handleSearchInput, 300ms)
   │
3. API Client: folderApi.search(query)
   │
4. HTTP GET /api/v1/folders/search?q=Documents
   │
5. Backend: Validate query length
   │
6. Service: searchFolders()
   │
7. Repository: Prisma FULLTEXT search
   │
8. MySQL: Execute full-text query
   │
9. Return results
   │
10. Frontend: Update store.searchResults
    │
11. Component: Display search results
```

## Error Handling Strategy

```
┌──────────────────────────────┐
│   User Input                 │
│        │                     │
│        ▼                     │
│  Frontend Validation         │
│        │                     │
│        ▼                     │
│  API Request                 │
│        │                     │
│        ▼                     │
│  Backend Route Handler       │
│        │                     │
│        ▼                     │
│  Input Validation (Zod)      │
│        │                     │
│        ▼                     │
│  Service Business Logic      │
│        │                     │
│        ▼                     │
│  Repository Query            │
│        │                     │
│        ▼                     │
│  Database Execute            │
│        │                     │
│   Error? ──Yes──► Throw      │
│        │          Error      │
│       No                     │
│        │                     │
│        ▼                     │
│  Success Response            │
│                              │
└──────────────────────────────┘
```

## Performance Optimizations

### Frontend

1. **Computed Properties**: Cache derived state
2. **Lazy Loading**: Load folders on-demand
3. **Debouncing**: Delay expensive operations
4. **Component Splitting**: Smaller bundles

### Backend

1. **Database Indexing**: Fast queries
2. **Query Optimization**: Efficient SQL
3. **Connection Pooling**: Prisma handles this
4. **Caching**: Layer for frequent queries

## Scalability Considerations

### Horizontal Scaling

- Multiple backend instances with load balancing
- Stateless API design
- Shared database

### Vertical Scaling

- Larger server resources
- Database query optimization
- Caching layer (Redis)

### Database Optimization

```typescript
// Pagination example (future)
const { page = 1, limit = 50 } = query;
const skip = (page - 1) * limit;
const [data, total] = await Promise.all([
  prisma.folder.findMany({ skip, take: limit }),
  prisma.folder.count()
]);
```

## Testing Strategy

### Frontend Testing

- Unit tests for components
- Store testing
- Integration tests

### Backend Testing

- Unit tests for services
- Repository tests
- Integration tests for routes

### E2E Testing (Future)

- Playwright or Cypress
- Full user workflows
- Multiple browsers

## Security Architecture

```
┌──────────────────────────────┐
│  SSL/TLS Encryption          │
│  (HTTPS)                     │
└───────────┬──────────────────┘
            │
┌───────────▼──────────────────┐
│  CORS Configuration          │
│  (Origin validation)         │
└───────────┬──────────────────┘
            │
┌───────────▼──────────────────┐
│  Input Validation            │
│  (Zod, sanitization)         │
└───────────┬──────────────────┘
            │
┌───────────▼──────────────────┐
│  SQL Injection Prevention     │
│  (Parameterized queries)     │
└───────────┬──────────────────┘
            │
┌───────────▼──────────────────┐
│  Error Handling              │
│  (Sanitized messages)        │
└──────────────────────────────┘
```

## Technology Stack Summary

| Layer | Technology |
|-------|-----------|
| Runtime | Bun |
| Frontend | Vue 3 + Vite |
| State Management | Pinia |
| HTTP Client | Axios |
| Backend Framework | Elysia |
| Language | TypeScript |
| ORM | Prisma |
| Database | MySQL |
| Build Tool | Vite |
| Testing | Vitest |

## Future Architecture Enhancements

1. **Authentication Layer**: Add user support
2. **Caching Layer**: Redis for performance
3. **Message Queue**: RabbitMQ for background jobs
4. **API Gateway**: Kong or Traefik
5. **Monitoring**: ELK Stack or Datadog
6. **GraphQL**: Alternative API layer
7. **WebSocket**: Real-time updates
8. **Microservices**: Service separation

---

For questions about architecture, see the README files in each package.
