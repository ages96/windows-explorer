# Quick Start Guide

Get the Windows Explorer application up and running in minutes!

## Prerequisites

- Node.js 18+ (for npm compatibility)
- Bun runtime (download from https://bun.sh)
- MySQL 8.0+ server
- Git

## Installation (5 minutes)

### 1. Clone and Setup

```bash
# Navigate to your workspace
cd /var/www/html_bc

# Clone the repository
git clone https://github.com/ages96/windows-explorer.git
cd windows-explorer

# Install root dependencies
bun install
```

### 2. Configure Backend

```bash
# Navigate to backend
cd packages/backend

# Create environment file
cp .env.example .env

# Edit .env with your database credentials
# DATABASE_URL="mysql://ages:12345678@localhost:3306/windows_explorer"
nano .env

# Install dependencies
bun install

# Setup database
bunx prisma migrate deploy
bun run seed

# Return to root
cd ../..
```

### 3. Configure Frontend

```bash
# Navigate to frontend
cd packages/frontend

# Install dependencies
bun install

# Return to root
cd ../..
```

## Running the Application (2 minutes)

### Option 1: Run Both Services Together

```bash
# From root directory
bun run dev
```

This starts:
- Backend API on `http://localhost:3000`
- Frontend on `http://localhost:5173`

### Option 2: Run Services Separately

**Terminal 1 - Backend:**
```bash
cd packages/backend
bun run dev
```

**Terminal 2 - Frontend:**
```bash
cd packages/frontend
bun run dev
```

## Access the Application

1. **Frontend**: Open `http://localhost:5173` in your browser
2. **Backend API**: `http://localhost:3000/api/v1`
3. **Swagger Docs**: `http://localhost:3000/swagger`
4. **Health Check**: `http://localhost:3000/health`

## What You Can Do

### Left Panel (Folder Tree)
- Click on folders to select them
- Folders expand/collapse to show subfolders
- Click "Expand All" button to expand everything

### Right Panel (Folder Contents)
- View subfolders and files in the selected folder
- File sizes displayed with human-readable format
- File types shown with icons
- Refresh button to reload contents

### Top Bar (Navigation)
- **Back/Forward** buttons for history
- **Home** button to return to root
- **Search box** to find folders and files

## Common Tasks

### View a Folder

1. Select a folder from the left panel
2. View its contents in the right panel
3. Click on subfolders to navigate deeper

### Search for Files or Folders

1. Type in the search box at the top
2. Results appear below the search box
3. Click a result to navigate to it

### Navigate Backwards

1. Click the "Back" button to go to previous folder
2. Click "Forward" to go forward in history
3. Click "Home" to return to root level

## Database Setup

### If You Need to Reset the Database

```bash
cd packages/backend

# Drop and recreate database
bunx prisma migrate reset

# Or just reseed data
bun run seed
```

### View Database

```bash
# Connect to MySQL
mysql -u ages -p -h localhost -D windows_explorer

# See tables
SHOW TABLES;

# View folders
SELECT * FROM Folder;

# View files
SELECT * FROM File;
```

## Troubleshooting

### "Cannot connect to database"

1. Check MySQL is running:
   ```bash
   sudo systemctl status mysql
   ```

2. Verify credentials in `.env`

3. Create database manually:
   ```bash
   mysql -u root -p << EOF
   CREATE DATABASE windows_explorer CHARACTER SET utf8mb4;
   CREATE USER 'ages'@'localhost' IDENTIFIED BY '12345678';
   GRANT ALL ON windows_explorer.* TO 'ages'@'localhost';
   FLUSH PRIVILEGES;
   EOF
   ```

### "Backend not responding"

1. Check if backend is running:
   ```bash
   curl http://localhost:3000/health
   ```

2. Check backend logs for errors:
   ```bash
   cd packages/backend
   bun run dev
   ```

3. Verify API URL is correct: `http://localhost:3000`

### "Folders not loading"

1. Verify database has data:
   ```bash
   cd packages/backend
   bun run seed
   ```

2. Check browser console for errors (F12)

3. Check network tab to see API responses

### Port Already in Use

If port 3000 or 5173 is already in use:

```bash
# Change backend port in .env
PORT=3001

# Or change frontend port in vite.config.ts
server: { port: 5174 }
```

## Building for Production

### Backend

```bash
cd packages/backend
bun run build
# Output in: dist/
```

### Frontend

```bash
cd packages/frontend
bun run build
# Output in: dist/
```

## Testing

### Run All Tests

```bash
bun run test
```

### Backend Tests Only

```bash
cd packages/backend
bun test
```

### Frontend Tests Only

```bash
cd packages/frontend
bun test
```

## Project Structure

```
windows-explorer/
├── packages/
│   ├── backend/          # Node.js/Elysia server
│   │   ├── src/
│   │   ├── prisma/       # Database schema
│   │   └── package.json
│   └── frontend/         # Vue 3 application
│       ├── src/
│       ├── index.html
│       └── package.json
├── API.md               # API documentation
├── ARCHITECTURE.md      # Architecture overview
├── DEPLOYMENT.md        # Deployment guide
└── README.md            # Main documentation
```

## Key Features

✅ Two-panel file explorer interface  
✅ Recursive folder structure (unlimited nesting)  
✅ Real-time search  
✅ Navigation history (back/forward)  
✅ Clean, modern UI  
✅ Responsive design  
✅ Type-safe with TypeScript  
✅ RESTful API with versioning  
✅ Comprehensive documentation  

## Next Steps

1. **Explore the API**: Visit http://localhost:3000/swagger
2. **Read the documentation**:
   - `README.md` - Overview
   - `API.md` - API endpoints
   - `ARCHITECTURE.md` - System design
   - `DEPLOYMENT.md` - Production deployment
3. **Try the application**: Create folders, add files, search
4. **Check the code**: Well-organized, commented code
5. **Run tests**: `bun run test`

## Development Tips

### Hot Reloading

- Backend reloads automatically on file changes
- Frontend reloads automatically on file changes
- Vue components update instantly

### Code Organization

Backend follows hexagonal architecture:
- `interface/` - HTTP routes
- `application/` - Business logic
- `domain/` - Data models
- `infrastructure/` - Database access
- `utils/` - Helper functions

Frontend uses modern patterns:
- Components - Vue 3 Single File Components
- Store - Pinia for state management
- Composition API - Modern Vue patterns
- Utils - Helper functions

### Debugging

**Backend:**
```bash
# Run with verbose logging
NODE_DEBUG=* bun run dev
```

**Frontend:**
- Open DevTools (F12)
- Vue DevTools extension recommended
- Check Network tab for API calls

## Performance Tips

1. **Database**: Queries are indexed for performance
2. **Caching**: Store caches folder tree
3. **Search**: Full-text indexes for fast searching
4. **Lazy Loading**: Folders load on-demand

## Getting Help

1. **API Issues**: Check `API.md` for endpoint details
2. **Architecture Questions**: See `ARCHITECTURE.md`
3. **Deployment Issues**: Check `DEPLOYMENT.md`
4. **Code Questions**: Read the comments in source files
5. **Errors**: Check browser console and backend logs

## Learning Resources

- Vue 3 Documentation: https://vuejs.org
- Elysia Documentation: https://elysiajs.com
- Prisma Documentation: https://www.prisma.io/docs
- TypeScript: https://www.typescriptlang.org/docs

## Common Commands Reference

```bash
# Start development
bun run dev

# Build for production
bun run build

# Run tests
bun run test

# Format code
bun run format

# Lint code
bun run lint

# View database
mysql -u ages -p windows_explorer

# Backend migration
cd packages/backend && bunx prisma migrate dev

# Clear build
rm -rf dist node_modules && bun install
```

## What's Next?

After getting familiar with the application:

1. **Extend Features**:
   - Add authentication
   - Add file uploads
   - Add real-time updates with WebSockets
   - Add trash/recycle bin

2. **Optimize Performance**:
   - Add caching layer (Redis)
   - Implement pagination
   - Add rate limiting
   - Profile slow queries

3. **Improve UI**:
   - Add dark mode
   - Add keyboard shortcuts
   - Add context menus
   - Add drag-and-drop

4. **Prepare for Production**:
   - Add authentication
   - Set up monitoring
   - Configure backups
   - Deploy to cloud

## Support & Contributing

- Issues: GitHub Issues
- Discussions: GitHub Discussions
- Documentation: See markdown files

---

**Enjoy using Windows Explorer!** 🚀

For detailed information, see the comprehensive documentation in the repository.
