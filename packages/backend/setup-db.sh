#!/bin/bash

# Database migration and setup script

echo "🚀 Starting database setup..."

# Check if MySQL is running
if ! command -v mysql &> /dev/null; then
    echo "❌ MySQL client not found. Please install MySQL first."
    exit 1
fi

# Create database and user if needed
echo "📦 Creating database..."
mysql -u root -p <<EOF
CREATE DATABASE IF NOT EXISTS windows_explorer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'ages'@'localhost' IDENTIFIED BY '12345678';
GRANT ALL PRIVILEGES ON windows_explorer.* TO 'ages'@'localhost';
FLUSH PRIVILEGES;
EOF

echo "✓ Database setup completed"
echo "🌱 Running Prisma migrations..."

# Generate Prisma client
bunx prisma generate

# Run migrations
bunx prisma migrate dev --name init

echo "✓ Migrations completed"
echo "🌱 Seeding database with sample data..."

# Seed database
bun run seed

echo "✅ Database setup complete!"
