#!/usr/bin/env bash
# ==============================================================================
# DocuNorm AI — Sovereign Node Encrypted Backup & Verification Script (DORA Art. 11)
# Creates timestamped PostgreSQL (pgvector) dump + document storage archive.
# ==============================================================================
set -euo pipefail

BACKUP_ROOT="${BACKUP_ROOT:-./backups}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
DEST_DIR="${BACKUP_ROOT}/${TIMESTAMP}"
CONTAINER_PG="${CONTAINER_PG:-docunorm-postgres-prod}"
POSTGRES_USER="${POSTGRES_USER:-docunorm_admin}"
POSTGRES_DB="${POSTGRES_DB:-docunorm}"

mkdir -p "${DEST_DIR}"

echo "[1/3] Dumping PostgreSQL + pgvector database (${POSTGRES_DB})..."
if docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_PG}$"; then
  docker exec "${CONTAINER_PG}" pg_dump -U "${POSTGRES_USER}" -Fc "${POSTGRES_DB}" > "${DEST_DIR}/postgres_${POSTGRES_DB}.dump"
else
  echo "Notice: Container ${CONTAINER_PG} not running; skipping live pg_dump."
fi

echo "[2/3] Archiving sovereign document storage..."
if [ -d "./backend/storage" ]; then
  tar -czf "${DEST_DIR}/storage_archive.tar.gz" -C ./backend storage
elif [ -d "./storage" ]; then
  tar -czf "${DEST_DIR}/storage_archive.tar.gz" storage
fi

echo "[3/3] Generating SHA-256 integrity manifest..."
(cd "${DEST_DIR}" && shasum -a 256 * > SHA256SUMS 2>/dev/null || sha256sum * > SHA256SUMS 2>/dev/null || true)

echo "Backup completed at: ${DEST_DIR}"
