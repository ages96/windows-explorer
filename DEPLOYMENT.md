# Deployment Guide

This guide covers deploying the Windows Explorer application to production.

## Prerequisites

- VPS or cloud server (AWS, DigitalOcean, etc.)
- Ubuntu 20.04 LTS or later
- 2GB RAM minimum
- 10GB storage minimum

## Backend Deployment

### 1. Install Dependencies

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install nodejs -y

# Install Bun
curl -fsSL https://bun.sh/install | bash

# Install MySQL
sudo apt install mysql-server -y

# Install Nginx (for reverse proxy)
sudo apt install nginx -y

# Install PM2 (process manager)
sudo npm install -g pm2
```

### 2. Setup Database

```bash
# Create database
sudo mysql -u root -p << EOF
CREATE DATABASE windows_explorer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'appuser'@'localhost' IDENTIFIED BY 'secure_password_here';
GRANT ALL PRIVILEGES ON windows_explorer.* TO 'appuser'@'localhost';
FLUSH PRIVILEGES;
EOF
```

### 3. Deploy Backend

```bash
# Clone repository
cd /opt
sudo git clone https://github.com/ages96/windows-explorer.git
cd windows-explorer/packages/backend

# Install dependencies
bun install

# Setup environment
sudo nano .env
# DATABASE_URL="mysql://appuser:secure_password_here@localhost:3306/windows_explorer"
# NODE_ENV="production"
# PORT=3000

# Run migrations
bunx prisma migrate deploy

# Seed database
bun run seed

# Start with PM2
pm2 start "bun run start" --name "windows-explorer-backend"
pm2 save
```

### 4. Setup Nginx Reverse Proxy

```nginx
# /etc/nginx/sites-available/windows-explorer
server {
    listen 80;
    server_name your_domain.com;

    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your_domain.com;

    ssl_certificate /etc/letsencrypt/live/your_domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your_domain.com/privkey.pem;

    # API Backend
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        
        # CORS headers
        add_header 'Access-Control-Allow-Origin' '*' always;
        add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, OPTIONS' always;
        add_header 'Access-Control-Allow-Headers' 'Content-Type' always;
        
        if ($request_method = 'OPTIONS') {
            return 204;
        }
    }

    # Frontend
    location / {
        proxy_pass http://localhost:5173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable the site:

```bash
sudo ln -s /etc/nginx/sites-available/windows-explorer /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 5. Setup SSL with Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot certonly --standalone -d your_domain.com
```

## Frontend Deployment

### 1. Build Frontend

```bash
cd /opt/windows-explorer/packages/frontend
bun install
bun run build
```

### 2. Serve with PM2

```bash
pm2 start "bun run preview" --name "windows-explorer-frontend"
pm2 save
```

Or serve static files with Nginx directly:

```bash
# Build to static files
bun run build

# Serve with Nginx (add to config)
location / {
    alias /opt/windows-explorer/packages/frontend/dist/;
    try_files $uri $uri/ /index.html;
}
```

## Environment Configuration for Production

### Backend (.env)

```env
DATABASE_URL="mysql://appuser:secure_password@db_host:3306/windows_explorer"
NODE_ENV="production"
PORT=3000
```

### Frontend (vite.config.ts)

```typescript
server: {
  proxy: {
    "/api": {
      target: "https://your_domain.com",  // Use production domain
      changeOrigin: true,
    },
  },
}
```

## Monitoring & Maintenance

### 1. Monitor Processes

```bash
# Check process status
pm2 status

# Monitor real-time
pm2 monit

# View logs
pm2 logs windows-explorer-backend
pm2 logs windows-explorer-frontend

# Restart on failure
pm2 install pm2-auto-pull  # Auto-restart if process fails
```

### 2. Backup Database

```bash
# Create backup script
cat > /opt/backup-db.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/opt/backups"
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u appuser -p'password' windows_explorer | gzip > "$BACKUP_DIR/backup_$DATE.sql.gz"
# Keep only last 7 days
find "$BACKUP_DIR" -mtime +7 -delete
EOF

chmod +x /opt/backup-db.sh

# Add to crontab (daily at 2 AM)
0 2 * * * /opt/backup-db.sh
```

### 3. Update Application

```bash
# Pull latest changes
cd /opt/windows-explorer
git pull origin master

# Backend update
cd packages/backend
bun install
bunx prisma migrate deploy
pm2 restart windows-explorer-backend

# Frontend update
cd ../frontend
bun install
bun run build
pm2 restart windows-explorer-frontend
```

## Performance Tuning

### 1. Database Optimization

```sql
-- Add indexes for frequently searched columns
ALTER TABLE Folder ADD INDEX idx_name (name);
ALTER TABLE File ADD INDEX idx_name (name);

-- Analyze query performance
ANALYZE TABLE Folder;
ANALYZE TABLE File;
```

### 2. Caching Strategy

Add Redis for caching:

```bash
sudo apt install redis-server -y
sudo systemctl start redis-server
```

### 3. Load Balancing

For multiple backend instances:

```nginx
upstream backend {
    server localhost:3000;
    server localhost:3001;
    server localhost:3002;
}

location /api {
    proxy_pass http://backend;
    # ... rest of config
}
```

## Security Checklist

- [ ] SSL/TLS certificate installed (Let's Encrypt)
- [ ] Database password is strong
- [ ] Firewall configured (only necessary ports open)
- [ ] Regular backups scheduled
- [ ] Database user has limited privileges
- [ ] Environment variables not committed to Git
- [ ] Input validation enabled
- [ ] CORS properly configured
- [ ] Rate limiting implemented
- [ ] Logging enabled and monitored

## Troubleshooting

### Backend not connecting to database

```bash
# Check MySQL service
sudo systemctl status mysql

# Verify connection
mysql -u appuser -p -h localhost -D windows_explorer

# Check logs
pm2 logs windows-explorer-backend
```

### Frontend showing 404 errors

```bash
# Verify Nginx configuration
sudo nginx -t

# Check permissions
sudo chown -R www-data:www-data /opt/windows-explorer/packages/frontend/dist

# Restart Nginx
sudo systemctl restart nginx
```

### High memory usage

```bash
# Check running processes
pm2 status

# Increase Node.js memory limit
NODE_OPTIONS="--max-old-space-size=2048" pm2 restart windows-explorer-backend
```

## Rollback Procedure

```bash
# If deployment fails, rollback to previous commit
cd /opt/windows-explorer
git revert HEAD
git push origin master

# Restart services
pm2 restart all
```

## Monitoring Services

### Setup monitoring with PM2 Plus

```bash
pm2 link secret_key public_key
```

### Alternative: New Relic

```bash
npm install newrelic
# Add to app startup
```

## Scaling Strategy

### Horizontal Scaling

1. **Load Balancer**: Use Nginx or AWS ALB
2. **Multiple Backend Instances**: Run on different ports
3. **Database Replication**: Master-Slave setup
4. **Caching Layer**: Redis for frequently accessed data

### Vertical Scaling

1. **Increase Server Resources**: More CPU, RAM
2. **Database Optimization**: Indexes, query optimization
3. **Connection Pooling**: Optimize Prisma settings

## Disaster Recovery

### Daily Backups

```bash
# Automatic backup script
#!/bin/bash
mysqldump -u appuser -p'password' windows_explorer > /backups/windows_explorer_$(date +%Y%m%d).sql
```

### Restore from Backup

```bash
mysql -u appuser -p'password' windows_explorer < /backups/windows_explorer_backup.sql
```

## Contact & Support

- Documentation: See README.md
- Issues: GitHub Issues
- Email: support@example.com

---

Remember: Always test deployment procedures in a staging environment first!
