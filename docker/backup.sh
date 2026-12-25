#!/bin/sh
# Nightly backup: the database (custom format, compressed) and the uploaded pictures. Restore with:
#   pg_restore --clean --if-exists -d "$DATABASE_URL" backups/warranty-YYYYMMDD-HHMMSS.dump
#   tar -xzf backups/uploads-YYYYMMDD-HHMMSS.tar.gz -C <uploads volume>
set -e
STAMP=$(date +%Y%m%d-%H%M%S)
KEEP="${BACKUP_KEEP_DAYS:-14}"
FILE="/backups/warranty-${STAMP}.dump"
pg_dump --format=custom --compress=9 --file="$FILE"
echo "[backup] wrote $FILE ($(du -h "$FILE" | cut -f1))"
find /backups -name 'warranty-*.dump' -mtime +"$KEEP" -delete
# /uploads is mounted read-only; absent when pictures live in S3.
if [ -d /uploads ]; then
  FILE="/backups/uploads-${STAMP}.tar.gz"
  tar -czf "$FILE.part" -C /uploads . && mv "$FILE.part" "$FILE"
  echo "[backup] wrote $FILE ($(du -h "$FILE" | cut -f1))"
  find /backups -name 'uploads-*.tar.gz' -mtime +"$KEEP" -delete
fi
# Copy /backups off-site (S3, rclone, …) — a backup on the same VPS is not a disaster-recovery plan.
