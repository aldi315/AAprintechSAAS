#!/bin/sh
set -e

# Apply pending Prisma migrations before starting. Set RUN_MIGRATIONS=false to skip.
if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
  echo "Running prisma migrate deploy..."
  (cd /migrate && ./node_modules/.bin/prisma migrate deploy)
fi

exec "$@"
