#!/usr/bin/env bash

set -e

API_URL="${API_URL:-http://localhost:8000}"
OUTPUT_DIR="app/ts/client/src/api/generated"
TEMP_SCHEMA="/tmp/openapi-schema.json"

echo "🔄 Generating TypeScript API client from FastAPI OpenAPI schema..."

echo "📡 Checking if FastAPI is running at ${API_URL}..."
if ! curl -sf "${API_URL}/health" > /dev/null; then
  echo "❌ Error: FastAPI is not running at ${API_URL}"
  echo "💡 Start the API with: make dev"
  exit 1
fi

echo "✅ FastAPI is running"

echo "📥 Fetching OpenAPI schema from ${API_URL}/openapi.json..."
if ! curl -sf "${API_URL}/openapi.json" -o "${TEMP_SCHEMA}"; then
  echo "❌ Error: Failed to fetch OpenAPI schema"
  exit 1
fi

echo "✅ Schema fetched successfully"

echo "⚙️  Generating TypeScript client..."
npx openapi-typescript-codegen \
  --input "${TEMP_SCHEMA}" \
  --output "${OUTPUT_DIR}" \
  --client fetch \
  --name ApiClient \
  --useOptions \
  --exportCore true \
  --exportServices true \
  --exportModels true

echo "✅ TypeScript client generated at ${OUTPUT_DIR}"

GENERATED_INDEX="${OUTPUT_DIR}/index.ts"
if [ -f "${GENERATED_INDEX}" ]; then
  echo -e "/**\n * Auto-generated API client from FastAPI OpenAPI schema\n * Do not edit manually - regenerate with: pnpm generate:api\n * Generated: $(date -u +"%Y-%m-%dT%H:%M:%SZ")\n */\n\n$(cat ${GENERATED_INDEX})" > "${GENERATED_INDEX}"
fi

rm -f "${TEMP_SCHEMA}"

echo "✨ API client generation complete!"
echo "💡 Import from: import { ApiClient } from '@/api/generated'"
