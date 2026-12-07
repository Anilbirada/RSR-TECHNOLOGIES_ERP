# RSR Technologies — Backup and Restore Guide

## 1. Manual Backup
Use `pg_dump` (or Render's managed PostgreSQL backups):
```bash
pg_dump "$DATABASE_URL" --no-owner --no-acl -F c -f rsr_backup_$(date +%Y%m%d).dump
```
The repository also includes `scripts/backup.sh` and `scripts/restore.sh`.

## 2. Automated Backups (Render)
Render Managed PostgreSQL provides scheduled daily backups on paid plans; always take a manual `pg_dump` snapshot before running schema migrations or data cleanups.

## 3. Restore Procedure
```bash
pg_restore --clean --if-exists --no-owner --no-acl -d "$DATABASE_URL" rsr_backup_YYYYMMDD.dump
```
After restoring, verify `GET /api/health` returns `{"ok": true, "db": "connected"}`.
