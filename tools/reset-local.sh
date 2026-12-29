#!/bin/sh
# Rebuilds the local test database from the migrations. Never touches the live one.
cd "$(dirname "$0")/.." && CI=1 npx wrangler d1 execute delicor --local --command "DROP TABLE IF EXISTS products;DROP TABLE IF EXISTS photos;DROP TABLE IF EXISTS meta;DROP TABLE IF EXISTS log;DROP TABLE IF EXISTS sessions;DROP TABLE IF EXISTS hits;DROP TABLE IF EXISTS usage;DROP TABLE IF EXISTS orders;DROP TABLE IF EXISTS stats;DROP TABLE IF EXISTS d1_migrations" >/dev/null && CI=1 npx wrangler d1 migrations apply delicor --local | grep -c "✅"
