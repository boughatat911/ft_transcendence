# SellerFlow — Backup & Disaster Recovery

## Overview

SellerFlow runs automated daily PostgreSQL backups inside Docker and keeps the last 7 days. Backups are stored in the `pg_backups` Docker volume.

## Automated Backups

The `pg-backup` service runs alongside the application stack and creates a compressed `pg_dump` backup daily at 02:00 UTC.

- **Schedule:** Daily at 02:00 UTC
- **Retention:** 7 days (configurable via `RETENTION_DAYS`)
- **Storage:** Docker volume `pg_backups` → `/backups` inside the container
- **Format:** Gzipped SQL (`<dbname>_YYYYMMDD_HHMMSS.sql.gz`)

### Start the backup service

```bash
docker compose up -d pg-backup
```

### Run a manual backup

```bash
docker exec sellerflow_backup /scripts/backup.sh
```
or
```bash
make backup
```


### List existing backups

```bash
docker exec sellerflow_backup ls -lh /backups/
```

or

```bash
make backup-list
```


### Copy a backup to your host

```bash
docker cp sellerflow_backup:/backups/<filename>.sql.gz ./
```

## Restore

List backups, then restore from one:
```bash
make backup-list
```
# Pick a filename, e.g. sellerflow_db_20261208_180000.sql.gz

```bash
make restore F=sellerflow_db_20261208_180000.sql.gz
```

Or directly:
```bash
docker exec -it sellerflow_backup /scripts/restore.sh /backups/sellerflow_db_20261208_180000.sql.gz
```
It will ask for confirmation (yes/no), then drop and recreate the DB. After restore, restart the backend:
docker restart backend

Then verify the app works at http://localhost:3000.

## Health Monitoring

The backend exposes health endpoints:

- **Public:** `GET /health` — returns API and database status (HTTP 200 or 503)
- **Super Admin:** `GET /super-admin/health` — detailed status (requires authentication)

### Quick check

```bash
curl http://localhost:5000/health
```

Healthy response:
```json
{
  "status": "healthy",
  "services": {
    "api": { "status": "healthy" },
    "database": { "status": "healthy", "latencyMs": 2 }
  }
}
```

## Configuration

| Variable | Default | Description |
|---|---|---|
| `RETENTION_DAYS` | `7` | Days to keep backups |
| `BACKUP_DIR` | `/backups` | Backup storage path inside container |
| `POSTGRES_DB` | (required) | Database name |
| `POSTGRES_USER` | (required) | Database user |
| `POSTGRES_PASSWORD` | (required) | Database password |
