#!/bin/bash
set -euo pipefail

# Daily PostgreSQL backup with 7-day retention.
# Runs inside the postgres container via docker exec or as a standalone cron job.

BACKUP_DIR="${BACKUP_DIR:-/backups}"
RETENTION_DAYS="${RETENTION_DAYS:-7}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
DB_NAME="${POSTGRES_DB:?POSTGRES_DB not set}"
DB_USER="${POSTGRES_USER:?POSTGRES_USER not set}"
export PGPASSWORD="${POSTGRES_PASSWORD:?POSTGRES_PASSWORD not set}"

BACKUP_FILE="${BACKUP_DIR}/${DB_NAME}_${TIMESTAMP}.sql.gz"

mkdir -p "$BACKUP_DIR"

echo "[$(date)] Starting backup of database '${DB_NAME}'..."

pg_dump -h "${PGHOST:-postgres}" -U "$DB_USER" -d "$DB_NAME" | gzip > "$BACKUP_FILE"

FILESIZE=$(du -h "$BACKUP_FILE" | cut -f1)
echo "[$(date)] Backup created: ${BACKUP_FILE} (${FILESIZE})"

# Prune backups older than retention period
DELETED=$(find "$BACKUP_DIR" -name "${DB_NAME}_*.sql.gz" -mtime "+${RETENTION_DAYS}" -print -delete | wc -l)
echo "[$(date)] Pruned ${DELETED} backup(s) older than ${RETENTION_DAYS} days."

echo "[$(date)] Backup complete."
