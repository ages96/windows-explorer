# Windows Explorer API Documentation

Complete REST API documentation for the Windows Explorer application.

## Base URL

```
http://localhost:3000/api/v1
```

## Authentication

Currently, the API does not require authentication. Authentication will be added in future versions.

## Response Format

All responses are in JSON format.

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
  "message": "Detailed error message"
}
```

### HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid input or validation error |
| 404 | Not Found - Resource does not exist |
| 500 | Internal Server Error - Server-side error |

## Folder Endpoints

### 1. Get Complete Folder Tree

Retrieve the full hierarchical structure of all folders.

**Endpoint:** `GET /folders`

**Description:** Returns all folders organized in a hierarchical tree structure starting from root folders.

**Parameters:** None

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Documents",
      "parentId": null,
      "children": [
        {
          "id": 2,
          "name": "Projects",
          "parentId": 1,
          "children": [...],
          "files": [...]
        }
      ],
      "files": []
    }
  ]
}
```

**Example Usage:**

```bash
curl http://localhost:3000/api/v1/folders
```

---

### 2. Get Folder With Direct Children

Retrieve a specific folder and its direct children (both subfolders and files).

**Endpoint:** `GET /folders/:id/children`

**Description:** Returns the specified folder along with its direct children. This endpoint does not return nested grandchildren.

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | number | Yes | Folder ID |

**Response:**

```json
{
  "success": true,
  "data": {
    "id": 2,
    "name": "Projects",
    "parentId": 1,
    "children": [
      {
        "id": 3,
        "name": "WebApp",
        "parentId": 2
      }
    ],
    "files": [
      {
        "id": 101,
        "name": "README.md",
        "size": 1024,
        "mimeType": "text/markdown",
        "createdAt": "2025-12-03T10:00:00Z"
      }
    ]
  }
}
```

**Example Usage:**

```bash
curl http://localhost:3000/api/v1/folders/2/children
```

---

### 3. Create Folder

Create a new folder.

**Endpoint:** `POST /folders`

**Description:** Creates a new folder. If no `parentId` is provided, the folder will be created at the root level.

**Request Body:**

```json
{
  "name": "NewFolder",
  "parentId": null
}
```

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| name | string | Yes | Folder name (1-255 characters, no invalid path characters) |
| parentId | number | No | Parent folder ID. If null, creates at root level |

**Response:**

```json
{
  "success": true,
  "data": {
    "id": 4,
    "name": "NewFolder",
    "parentId": null,
    "createdAt": "2025-12-03T10:30:00Z",
    "updatedAt": "2025-12-03T10:30:00Z"
  }
}
```

**Validation Rules:**

- Name must be between 1-255 characters
- Name cannot be empty or whitespace only
- Name cannot contain: `< > : " / \ | ? *`

**Errors:**

```json
{
  "success": false,
  "error": "VALIDATION_ERROR",
  "message": "Invalid folder name. Name must be 1-255 characters..."
}
```

**Example Usage:**

```bash
curl -X POST http://localhost:3000/api/v1/folders \
  -H "Content-Type: application/json" \
  -d '{
    "name": "MyNewFolder",
    "parentId": 1
  }'
```

---

### 4. Search Folders

Search for folders by name.

**Endpoint:** `GET /folders/search`

**Description:** Full-text search for folders by name. Returns up to 50 results.

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| q | string | Yes | Search query (minimum 2 characters) |

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Documents",
      "parentId": null,
      "createdAt": "2025-12-01T00:00:00Z"
    },
    {
      "id": 5,
      "name": "My Documents",
      "parentId": 2,
      "createdAt": "2025-12-02T00:00:00Z"
    }
  ]
}
```

**Example Usage:**

```bash
curl "http://localhost:3000/api/v1/folders/search?q=Documents"
```

---

## File Endpoints

### 1. Get Files in Folder

Retrieve all files within a specific folder.

**Endpoint:** `GET /files/folder/:folderId`

**Description:** Returns all files that belong to the specified folder.

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| folderId | number | Yes | Folder ID |

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": 101,
      "name": "document.pdf",
      "folderId": 1,
      "size": 2048000,
      "mimeType": "application/pdf",
      "createdAt": "2025-12-02T14:30:00Z"
    },
    {
      "id": 102,
      "name": "image.jpg",
      "folderId": 1,
      "size": 512000,
      "mimeType": "image/jpeg",
      "createdAt": "2025-12-02T15:00:00Z"
    }
  ]
}
```

**Example Usage:**

```bash
curl http://localhost:3000/api/v1/files/folder/1
```

---

### 2. Create File

Create a new file record.

**Endpoint:** `POST /files`

**Description:** Creates a new file record in the database. Note: This only creates a record; actual file upload functionality can be added later.

**Request Body:**

```json
{
  "name": "document.pdf",
  "folderId": 1,
  "size": 2048000,
  "mimeType": "application/pdf"
}
```

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| name | string | Yes | File name (1-255 characters) |
| folderId | number | Yes | Parent folder ID |
| size | number | No | File size in bytes (default: 0) |
| mimeType | string | No | MIME type (default: application/octet-stream) |

**Response:**

```json
{
  "success": true,
  "data": {
    "id": 103,
    "name": "document.pdf",
    "folderId": 1,
    "size": 2048000,
    "mimeType": "application/pdf",
    "createdAt": "2025-12-03T10:30:00Z",
    "updatedAt": "2025-12-03T10:30:00Z"
  }
}
```

**Example Usage:**

```bash
curl -X POST http://localhost:3000/api/v1/files \
  -H "Content-Type: application/json" \
  -d '{
    "name": "report.pdf",
    "folderId": 1,
    "size": 1500000,
    "mimeType": "application/pdf"
  }'
```

---

### 3. Search Files

Search for files by name.

**Endpoint:** `GET /files/search`

**Description:** Full-text search for files by name. Returns up to 50 results.

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| q | string | Yes | Search query (minimum 2 characters) |

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": 101,
      "name": "report.pdf",
      "folderId": 1,
      "size": 1024000,
      "mimeType": "application/pdf",
      "createdAt": "2025-12-02T10:00:00Z"
    }
  ]
}
```

**Example Usage:**

```bash
curl "http://localhost:3000/api/v1/files/search?q=report"
```

---

## System Endpoints

### 1. Health Check

Check if the API is running and healthy.

**Endpoint:** `GET /health`

**Description:** Returns the health status of the API.

**Response:**

```json
{
  "status": "ok",
  "timestamp": "2025-12-03T10:30:00.000Z"
}
```

**Example Usage:**

```bash
curl http://localhost:3000/api/v1/health
```

---

### 2. Swagger Documentation

Interactive API documentation.

**URL:** `http://localhost:3000/swagger`

**Description:** Browse and test all API endpoints using Swagger UI.

---

## Common MIME Types

| Extension | MIME Type |
|-----------|-----------|
| .pdf | application/pdf |
| .txt | text/plain |
| .json | application/json |
| .xml | application/xml |
| .jpg | image/jpeg |
| .png | image/png |
| .gif | image/gif |
| .mp4 | video/mp4 |
| .mp3 | audio/mpeg |
| .zip | application/zip |
| .doc | application/msword |
| .xlsx | application/vnd.ms-excel |

---

## Error Codes

| Error Code | Status | Description |
|-----------|--------|-------------|
| VALIDATION_ERROR | 400 | Input validation failed |
| NOT_FOUND | 404 | Resource not found |
| INTERNAL_ERROR | 500 | Server-side error |

---

## Rate Limiting

Rate limiting is not currently implemented but will be added in a future version.

Recommended rates:
- 100 requests per minute for general endpoints
- 10 requests per minute for search endpoints

---

## Pagination

Pagination is not currently implemented but will be added in a future version.

Future pagination format:

```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "pageSize": 50,
    "total": 150,
    "pages": 3
  }
}
```

---

## Versioning

The API is currently at version 1.0.0.

Future versions will be available at:
- `/api/v2/...` (future)
- `/api/v3/...` (future)

---

## Best Practices for Using the API

1. **Always validate input** on the client side before sending
2. **Cache responses** where appropriate to reduce server load
3. **Handle errors gracefully** with proper error messages to users
4. **Use appropriate HTTP methods**: GET (retrieve), POST (create)
5. **Include Content-Type header** when sending JSON data
6. **Implement retry logic** for failed requests
7. **Log API calls** for debugging and monitoring

---

## Example Client Implementation

### JavaScript / Node.js

```javascript
const API_BASE = 'http://localhost:3000/api/v1';

// Get folder tree
const getFolderTree = async () => {
  const response = await fetch(`${API_BASE}/folders`);
  return response.json();
};

// Create folder
const createFolder = async (name, parentId) => {
  const response = await fetch(`${API_BASE}/folders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, parentId })
  });
  return response.json();
};

// Search files
const searchFiles = async (query) => {
  const response = await fetch(`${API_BASE}/files/search?q=${query}`);
  return response.json();
};
```

### Python

```python
import requests

API_BASE = 'http://localhost:3000/api/v1'

# Get folder tree
response = requests.get(f'{API_BASE}/folders')
data = response.json()

# Create folder
payload = {'name': 'NewFolder', 'parentId': None}
response = requests.post(f'{API_BASE}/folders', json=payload)
```

### cURL

```bash
# Get folder tree
curl http://localhost:3000/api/v1/folders

# Create folder
curl -X POST http://localhost:3000/api/v1/folders \
  -H 'Content-Type: application/json' \
  -d '{"name": "NewFolder", "parentId": null}'
```

---

## Support

For issues or questions:
1. Check the endpoint documentation above
2. Review error messages carefully
3. Check browser console for client-side errors
4. Check server logs for backend errors
5. Open an issue on GitHub

---

Last Updated: December 3, 2025
