#!/usr/bin/env bash
set -euo pipefail

# Bootstrap .env from .env.example if missing
if [ ! -f .env ]; then
  echo "📝 Creating .env from .env.example..."
  SECRET=$(node -e 'console.log(require("node:crypto").randomBytes(32).toString("hex"))')
  sed "s/replace-with-a-random-32-byte-hex-secret/${SECRET}/" .env.example > .env
fi

# Start the database container in the background
echo "🚀 Starting Postgres container..."
docker compose up -d

# Wait for Postgres to be ready
echo "⏳ Waiting for Postgres to be ready..."
until docker compose exec -T db pg_isready -U devuser -d blog_db > /dev/null 2>&1; do
  sleep 1
done

# Ensure database is synced with schema
echo "🔄 Syncing database with Prisma schema..."
npx prisma db push

# Seed initial sample data if the database is empty
echo "🌱 Ensuring initial seed data..."
node scripts/seed.mjs --if-empty

# Start the Next.js dev server
echo "✨ Starting Next.js dev server..."
npm run dev
