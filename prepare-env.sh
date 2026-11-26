#!/bin/sh
set -e

# Sensible defaults so the container still boots if the vars are not
# provided (e.g. someone forgot to set them) - it just falls back to
# what used to be hardcoded in environment.ts.
: "${API_BASE_URL:=http://4.213.226.73/zimutail/api/v1}"
: "${DEFAULT_ORGANIZATION_ID:=5f8d0f3d5d8c1f2b3c4d5e6f}"

export API_BASE_URL
export DEFAULT_ORGANIZATION_ID

echo "Generating runtime config (assets/env.js)"
echo "  API_BASE_URL=${API_BASE_URL}"
echo "  DEFAULT_ORGANIZATION_ID=${DEFAULT_ORGANIZATION_ID}"

envsubst '${API_BASE_URL} ${DEFAULT_ORGANIZATION_ID}' \
  < /usr/share/nginx/html/assets/env.template.js \
  > /usr/share/nginx/html/assets/env.js


exec "$@"
