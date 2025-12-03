# Windows Explorer - File Management System

A modern, Windows Explorer-like web application built with Vue 3, TypeScript, Elysia, and MySQL. This application demonstrates clean architecture, best practices, and scalability principles.

## Features

### Core Features
- ✅ Two-panel horizontal layout (left: folder tree, right: subfolder/file listing)
- ✅ Recursive folder structure with unlimited nesting
- ✅ Click to view direct subfolders and files
- ✅ Collapsible/expandable folder tree
- ✅ File display with metadata

### Bonus Features
- 🔍 Search functionality for folders and files
- 🎨 Modern UI with responsive design
- 📦 Monorepo structure with Bun
- 🏗️ Clean/Hexagonal architecture
- 🧪 Unit tests and service layer
- 📚 REST API with versioning
- 🗄️ ORM integration (Prisma)

## Tech Stack

### Backend
- **Runtime**: Bun
- **Framework**: Elysia
- **Language**: TypeScript
- **ORM**: Prisma
- **Database**: MySQL
- **Architecture**: Hexagonal/Clean Architecture

### Frontend
- **Framework**: Vue 3
- **Composition API**: Official Vue 3 API
- **State Management**: Pinia
- **HTTP Client**: Axios
- **Build Tool**: Vite
- **Language**: TypeScript
- **Styling**: SCSS

## Project Structure

```
windows-explorer/
├── packages/
│   ├── backend/
│   │   ├── src/
│   │   │   ├── application/
│   │   │   │   ├── services.ts
│   │   │   │   └── __tests__/
│   │   │   ├── database/
│   │   │   │   ├── connection.ts
│   │   │   │   └── seed.ts
│   │   │   ├── domain/
│   │   │   │   └── schemas.ts
│   │   │   ├── infrastructure/
│   │   │   │   └── repositories.ts
│   │   │   ├── interface/
│   │   │   │   └── routes.ts
│   │   │   └── index.ts
│   │   ├── prisma/
│   │   │   └── schema.prisma
│   │   └── package.json
│   └── frontend/
│       ├── src/
│       │   ├── api/
│       │   │   └── client.ts
│       │   ├── components/
│       │   │   ├── Header.vue
│       │   │   ├── FolderTree.vue
│       │   │   ├── FolderTreeNode.vue
│       │   │   └── FolderContent.vue
│       │   ├── stores/
│       │   │   └── explorer.ts
│       │   ├── App.vue
│       │   └── main.ts
│       ├── index.html
│       └── package.json
└── package.json
```

## Architecture

### Backend Architecture (Hexagonal/Clean)

```
Interface Layer (Routes)
    ↓
Application Layer (Services)
    ↓
Domain Layer (Schemas)
    ↓
Infrastructure Layer (Repositories)
    ↓
Database Layer (Prisma)
```

### Principles Applied

- **Single Responsibility**: Each class has one reason to change
- **Open/Closed**: Open for extension, closed for modification
- **Dependency Inversion**: Depend on abstractions, not concretions
- **Interface Segregation**: Specific interfaces for specific needs
- **Liskov Substitution**: Subtypes must be substitutable

## Getting Started

### Prerequisites

- Bun (latest version)
- MySQL 8.0+
- Node.js 18+ (for npm compatibility)

### Installation

1. Clone the repository:

```bash
git clone https://github.com/ages96/windows-explorer.git
cd windows-explorer
```

2. Set up environment variables:

```bash
# Backend .env
cd packages/backend
cat > .env << EOF
DATABASE_URL="mysql://ages:12345678@localhost:3306/windows_explorer"
NODE_ENV="development"
PORT=3000
EOF
```

3. Install dependencies:

```bash
bun install
```

4. Set up the database:

```bash
# From backend directory
bunx prisma migrate dev
bun run seed
```

### Development

Start both backend and frontend:

```bash
# From root directory
bun run dev
```

Or run them separately:

```bash
# Terminal 1: Backend
cd packages/backend
bun run dev

# Terminal 2: Frontend
cd packages/frontend
bun run dev
```

### API Endpoints

#### Folders

- `GET /api/v1/folders` - Get complete folder tree
- `GET /api/v1/folders/:id/children` - Get direct children of a folder
- `POST /api/v1/folders` - Create new folder
- `GET /api/v1/folders/search?q=query` - Search folders

#### Files

- `GET /api/v1/files/folder/:folderId` - Get files in a folder
- `POST /api/v1/files` - Create new file
- `GET /api/v1/files/search?q=query` - Search files

### Database Schema

```sql
-- Folders table
CREATE TABLE Folder (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  parentId INT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (parentId) REFERENCES Folder(id) ON DELETE CASCADE,
  FULLTEXT INDEX (name)
);

-- Files table
CREATE TABLE File (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  folderId INT NOT NULL,
  size INT DEFAULT 0,
  mimeType VARCHAR(255) DEFAULT 'application/octet-stream',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (folderId) REFERENCES Folder(id) ON DELETE CASCADE,
  FULLTEXT INDEX (name)
);
```

## Testing

```bash
# Run tests
bun run test

# Watch mode
cd packages/backend
bun test --watch
```

## Build

```bash
# Build both packages
bun run build

# Or individually
cd packages/backend && bun build src/index.ts --outdir dist
cd packages/frontend && bun run build
```

## Best Practices Implemented

### Code Quality
- ✅ TypeScript for type safety
- ✅ Strict type checking enabled
- ✅ ESNext modules for better tree-shaking
- ✅ Consistent code structure

### Architecture
- ✅ Separation of concerns (Layers)
- ✅ Dependency injection
- ✅ Repository pattern
- ✅ Service layer for business logic
- ✅ Schema validation with Zod

### Database
- ✅ ORM (Prisma) for type-safe queries
- ✅ Migrations for schema versioning
- ✅ Foreign key constraints
- ✅ Indexes for performance
- ✅ Cascading deletes

### Frontend
- ✅ Composition API for better code organization
- ✅ Pinia for state management
- ✅ Component-based architecture
- ✅ Responsive design
- ✅ Error handling

### API
- ✅ REST API standards
- ✅ API versioning (/api/v1)
- ✅ Consistent response format
- ✅ HTTP status codes
- ✅ Swagger documentation

## Performance Considerations

- Query optimization with indexing
- Lazy loading of folder tree
- Pagination-ready architecture
- Connection pooling (Prisma)
- Client-side caching with Pinia
- Efficient folder traversal algorithm

## Future Enhancements

- [ ] Pagination for large datasets
- [ ] Real-time updates with WebSockets
- [ ] Multi-user support with authentication
- [ ] Advanced search with filters
- [ ] Batch operations
- [ ] API rate limiting
- [ ] GraphQL API option
- [ ] E2E testing

## License

MIT

## Author

Agus Santoso (ages96)

---

Built with ❤️ using modern web technologies
