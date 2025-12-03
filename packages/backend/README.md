# Windows Explorer Backend API

A clean, scalable REST API built with Elysia, TypeScript, and Prisma ORM.

## Architecture

The backend follows **Hexagonal/Clean Architecture** principles with clear separation of concerns:

```
┌─────────────────────────┐
│   Interface Layer       │  ← Routes, HTTP handlers
│   (interface/)          │
└────────────┬────────────┘
             │
┌────────────▼────────────┐
│ Application Layer       │  ← Services, business logic
│ (application/)          │
└────────────┬────────────┘
             │
┌────────────▼────────────┐
│   Domain Layer          │  ← Schemas, validation
│   (domain/)             │
└────────────┬────────────┘
             │
┌────────────▼────────────┐
│ Infrastructure Layer    │  ← Repositories
│ (infrastructure/)       │
└────────────┬────────────┘
             │
┌────────────▼────────────┐
│   Database Layer        │  ← Prisma ORM
│   (database/)           │
└─────────────────────────┘
```

## SOLID Principles Applied

- **S**ingle Responsibility: Each class has one reason to change
- **O**pen/Closed: Open for extension, closed for modification
- **L**iskov Substitution: Derived classes substitute parent classes
- **I**nterface Segregation: Specific interfaces for specific needs
- **D**ependency Inversion: Depend on abstractions, not concretions

## API Endpoints

### Base URL: `http://localhost:3000/api/v1`

#### Folders

```
GET     /folders              - Get full folder tree
GET     /folders/:id/children - Get direct children of a folder
POST    /folders              - Create new folder
GET     /folders/search       - Search folders
```

#### Files

```
GET     /files/folder/:id     - Get files in a folder
POST    /files                - Create new file
GET     /files/search         - Search files
```

#### System

```
GET     /health               - Health check
GET     /swagger              - API documentation
```

## Request/Response Format

### Success Response

```json
{
  "success": true,
  "data": { ... }
}
```

### Error Response

```json
{
  "success": false,
  "error": "ERROR_CODE",
  "message": "Error description"
}
```

## Setup & Installation

### Prerequisites

- Node.js 18+
- Bun runtime
- MySQL 8.0+

### Installation Steps

1. Install dependencies:

```bash
bun install
```

2. Configure environment variables (`.env`):

```env
DATABASE_URL="mysql://ages:12345678@localhost:3306/windows_explorer"
NODE_ENV="development"
PORT=3000
```

3. Setup database:

```bash
# Run migrations
bunx prisma migrate dev

# Seed sample data
bun run seed
```

## Running the Server

### Development Mode

```bash
bun run dev
```

The server will start at `http://localhost:3000`

### Production Build

```bash
bun run build
bun run start
```

## Testing

```bash
# Run all tests
bun test

# Watch mode
bun test --watch
```

## Project Structure

```
src/
├── application/          ← Service layer, business logic
│   ├── services.ts
│   └── __tests__/
├── database/            ← Database connection and seeding
│   ├── connection.ts
│   └── seed.ts
├── domain/              ← Business rules, validation schemas
│   └── schemas.ts
├── infrastructure/      ← Data access, repositories
│   └── repositories.ts
├── interface/           ← HTTP routes and controllers
│   └── routes.ts
├── utils/               ← Helper functions
│   └── helpers.ts
└── index.ts             ← Application entry point

prisma/
└── schema.prisma        ← Database schema definition
```

## Database Schema

### Folders Table

Hierarchical structure supporting unlimited nesting:

```sql
CREATE TABLE Folder (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  parentId INT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (parentId) REFERENCES Folder(id) ON DELETE CASCADE,
  FULLTEXT INDEX (name)
);
```

### Files Table

Files associated with folders:

```sql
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

## Key Features

### Clean Code

- ✅ TypeScript for type safety
- ✅ Strict type checking enabled
- ✅ Consistent code structure
- ✅ Comprehensive error handling

### Architecture

- ✅ Hexagonal/Clean Architecture
- ✅ Separation of concerns
- ✅ Dependency injection
- ✅ Repository pattern
- ✅ Service layer pattern

### Database

- ✅ Prisma ORM for type-safe queries
- ✅ Database migrations
- ✅ Foreign key constraints
- ✅ Cascading deletes
- ✅ Indexes for performance
- ✅ Full-text search support

### API

- ✅ REST API standards
- ✅ API versioning (/api/v1)
- ✅ Zod schema validation
- ✅ Swagger documentation
- ✅ CORS support
- ✅ Global error handling

### Testing

- ✅ Unit tests for services
- ✅ Validation testing
- ✅ Error handling tests

## Performance Optimization

1. **Database Indexing**: Indexed `parentId` and `name` fields for fast queries
2. **Full-Text Search**: MySQL FULLTEXT indexes for search functionality
3. **Connection Pooling**: Prisma handles connection pooling automatically
4. **Query Optimization**: Efficient recursive queries with nested includes
5. **Pagination Ready**: Architecture supports easy pagination addition

## Error Handling

The API includes comprehensive error handling:

- **ValidationError** (400): Input validation failures
- **NotFoundError** (404): Resource not found
- **AppError** (500): Application errors

Example error response:

```json
{
  "success": false,
  "error": "VALIDATION_ERROR",
  "message": "Invalid folder name. Name must be 1-255 characters..."
}
```

## Best Practices

### Code Organization

- Single Responsibility: Each file has one purpose
- Clear naming: Functions and variables have descriptive names
- Modularity: Reusable functions and services
- No circular dependencies

### Security

- Input validation on all endpoints
- Filename/foldername sanitization
- SQL injection prevention (Prisma handles this)
- CORS configuration
- Error message sanitization

### Maintainability

- Consistent code style
- Comprehensive comments for complex logic
- Test coverage for critical paths
- Version control discipline

## Scaling Considerations

### For Large Datasets

1. **Pagination**: Add limit/offset parameters
2. **Caching**: Implement Redis caching for frequently accessed data
3. **Database Optimization**: Add more indexes as needed
4. **Read Replicas**: Use database replicas for read-heavy operations

### For High Concurrency

1. **Connection Pooling**: Already handled by Prisma
2. **Rate Limiting**: Implement rate limiting middleware
3. **Load Balancing**: Use reverse proxy (Nginx)
4. **Async Processing**: Use job queues for heavy operations

### Example Scaling Enhancements

```typescript
// Future pagination support
const { page = 1, limit = 50 } = query;
const skip = (page - 1) * limit;
const data = await db.folder.findMany({ skip, take: limit });
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| DATABASE_URL | MySQL connection string | Required |
| NODE_ENV | Environment (development/production) | development |
| PORT | Server port | 3000 |

## Documentation

API documentation is available at:
- Swagger UI: `http://localhost:3000/swagger`
- Health Check: `http://localhost:3000/health`

## Dependencies

- **elysia**: Modern, fast web framework
- **prisma**: Type-safe ORM
- **@prisma/client**: Prisma runtime
- **zod**: TypeScript-first schema validation
- **@elysiajs/cors**: CORS middleware
- **@elysiajs/swagger**: Swagger documentation

## Development Tools

- **bun**: JavaScript runtime and package manager
- **typescript**: Type safety
- **vitest**: Testing framework

## Future Enhancements

- [ ] Authentication and authorization
- [ ] Rate limiting
- [ ] Caching layer (Redis)
- [ ] Bulk operations
- [ ] WebSocket support for real-time updates
- [ ] GraphQL API option
- [ ] Advanced search filters
- [ ] Audit logging

## License

MIT

---

Built with ❤️ using modern web technologies
