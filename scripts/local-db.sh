#!/usr/bin/env bash
# Starts a project-local PostgreSQL cluster (no sudo, no system DB changes).
# Data lives in ./.pgdata, listens on 127.0.0.1:5433, trust auth (dev only).
set -euo pipefail
cd "$(dirname "$0")/.."
PGBIN="${PGBIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)}"
DATA="$PWD/.pgdata"
PORT="${PGPORT_LOCAL:-5433}"

if [ ! -d "$DATA" ]; then
  "$PGBIN/initdb" -D "$DATA" -U wedding --auth=trust -E UTF8 >/dev/null
  echo "Initialised cluster in $DATA"
fi
if ! "$PGBIN/pg_isready" -h 127.0.0.1 -p "$PORT" >/dev/null 2>&1; then
  "$PGBIN/pg_ctl" -D "$DATA" -o "-p $PORT -k /tmp -c listen_addresses=127.0.0.1" -l "$DATA/server.log" -w start >/dev/null
  echo "PostgreSQL started on 127.0.0.1:$PORT"
fi
"$PGBIN/psql" -h 127.0.0.1 -p "$PORT" -U wedding -d postgres -tc "SELECT 1 FROM pg_database WHERE datname='wedding_guest_manager'" | grep -q 1 \
  || "$PGBIN/createdb" -h 127.0.0.1 -p "$PORT" -U wedding wedding_guest_manager
echo "Database ready: postgresql://wedding@127.0.0.1:$PORT/wedding_guest_manager"
