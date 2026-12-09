#!/bin/bash
set -euo pipefail

# Restore a PostgreSQL backup.
# Usage: ./restore.sh <backup_file.sql.gz>

BACKUP_FILE="${1:?Usage: restore.sh <backup_file.sql.gz>}"
DB_NAME="${POSTGRES_DB:?POSTGRES_DB not set}"
DB_USER="${POSTGRES_USER:?POSTGRES_USER not set}"
export PGPASSWORD="${POSTGRES_PASSWORD:?POSTGRES_PASSWORD not set}"

if [ ! -f "$BACKUP_FILE" ]; then
    echo "Error: Backup file not found: $BACKUP_FILE"
    exit 1
fi

echo "=== SellerFlow Database Restore ==="
echo "File:     $BACKUP_FILE"
echo "Database: $DB_NAME"
echo "User:     $DB_USER"
echo ""
echo "WARNING: This will drop and recreate the database '${DB_NAME}'."
echo "         All current data will be replaced with the backup."
echo ""
read -rp "Continue? (yes/no): " CONFIRM

if [ "$CONFIRM" != "yes" ] && [ "$CONFIRM" != "y" ]; then
    echo "Restore cancelled."
    exit 0
fi

echo ""
echo "[$(date)] Terminating active connections to '${DB_NAME}'..."
psql -h "${PGHOST:-postgres}" -U "$DB_USER" -d postgres -c "
  SELECT pg_terminate_backend(pid)
  FROM pg_stat_activity
  WHERE datname = '${DB_NAME}' AND pid <> pg_backend_pid();
" 2>/dev/null || true

echo "[$(date)] Dropping database '${DB_NAME}'..."
dropdb -h "${PGHOST:-postgres}" -U "$DB_USER" --if-exists "$DB_NAME"

echo "[$(date)] Creating database '${DB_NAME}'..."
createdb -h "${PGHOST:-postgres}" -U "$DB_USER" "$DB_NAME"

echo "[$(date)] Restoring from backup..."
gunzip -c "$BACKUP_FILE" | psql -h "${PGHOST:-postgres}" -U "$DB_USER" -d "$DB_NAME" --quiet

echo "[$(date)] Restore complete. Database '${DB_NAME}' restored from:"
echo "  $BACKUP_FILE"
