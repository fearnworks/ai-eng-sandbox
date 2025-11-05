# Frontend Docker Configuration

This directory contains the Docker configuration for the AgentEnv TypeScript/React frontend application.

## Overview

The frontend uses a multi-stage Docker build with separate images for development and production:

- **Development**: Vite dev server with Hot Module Replacement (HMR) for fast development
- **Production**: Nginx serving optimized static builds with security headers and API proxying

## Quick Start

### Development Mode

Start the full development stack (backend + frontend):

```bash
docker compose up -d
```

The frontend will be available at `http://localhost:5173`

### Production Mode

Start the production stack:

```bash
docker compose -f docker/docker-compose.prod.yml up -d
```

The frontend will be available at `http://localhost`

## Docker Images

### Development Image

- **Base**: Node 22.12-alpine
- **Package Manager**: pnpm 10.9.0
- **Dev Server**: Vite with HMR enabled
- **Port**: 5173
- **Size**: ~466 MB

Features:
- Source code mounted as volumes for instant HMR
- Named volumes for node_modules to prevent conflicts
- All development dependencies included

### Production Image

- **Base**: Nginx 1.27-alpine
- **Build Tool**: Vite (production build)
- **Port**: 80
- **Size**: ~52 MB

Features:
- Multi-stage build for minimal image size
- Gzip compression enabled
- Security headers (X-Frame-Options, CSP, etc.)
- SPA routing support (all routes serve index.html)
- Static asset caching (1 year for immutable assets)
- API proxy to backend at `/api/*`
- Health check endpoint at `/health`

## File Structure

```
docker/frontend/
├── Dockerfile          # Multi-stage build configuration
├── nginx.conf          # Production nginx configuration
├── .dockerignore       # Files to exclude from build context
└── README.md           # This file
```

## Build Commands

### Build Development Image

```bash
docker build -f docker/frontend/Dockerfile --target development -t agentenv-frontend:dev .
```

### Build Production Image

```bash
docker build -f docker/frontend/Dockerfile --target production -t agentenv-frontend:prod .
```

### Run Development Container Standalone

```bash
docker run -p 5173:5173 \
  -v $(pwd)/app/ts/client/src:/app/app/ts/client/src \
  -v $(pwd)/app/ts/client/public:/app/app/ts/client/public \
  -v frontend_node_modules:/app/node_modules \
  agentenv-frontend:dev
```

### Run Production Container Standalone

```bash
docker run -p 80:80 agentenv-frontend:prod
```

## Environment Variables

The frontend supports the following environment variables (set in docker-compose files):

| Variable | Development | Production | Description |
|----------|------------|------------|-------------|
| `VITE_API_URL` | `http://localhost:8000` | `/api` | Backend API endpoint |
| `VITE_APP_NAME` | `AgentEnv` | `AgentEnv` | Application name |
| `VITE_ENVIRONMENT` | `development` | `production` | Environment identifier |
| `VITE_ENABLE_OBSERVABILITY` | `true` | `false` | Enable Phoenix tracing |
| `VITE_PHOENIX_ENDPOINT` | `http://localhost:6006` | `http://localhost:6006` | Phoenix UI endpoint |

**Note**: Vite environment variables are baked into the build at build time. Changes require rebuilding the image.

## Nginx Configuration

The production image uses a custom nginx configuration with:

### SPA Routing

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

All client-side routes are handled by serving `index.html`.

### API Proxy

```nginx
location /api/ {
    proxy_pass http://agentenv-api:8000/;
    # ... proxy headers
}
```

Requests to `/api/*` are proxied to the backend service.

### Caching Strategy

- **index.html**: No cache (`Cache-Control: no-cache`)
- **Static assets** (`.js`, `.css`, `.woff2`, etc.): 1 year cache with immutable flag
- **Gzip compression**: Enabled for text, JS, CSS, JSON, SVG

### Security Headers

- `X-Frame-Options: SAMEORIGIN`
- `X-Content-Type-Options: nosniff`
- `X-XSS-Protection: 1; mode=block`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Content-Security-Policy`: Configured for React app

### Health Check

The `/health` endpoint returns `200 OK` for Docker health checks:

```bash
curl http://localhost/health
# Output: OK
```

## Volume Mounts

### Development Volumes

The development container mounts source code for HMR:

- `./app/ts/client/src` → Container source directory
- `./app/ts/client/public` → Static assets
- `./app/ts/client/index.html` → HTML entry point
- `./biome.json` → Linter configuration
- Named volumes for `node_modules` to prevent host conflicts

### Production

No volumes needed - all files are baked into the image.

## Troubleshooting

### HMR Not Working

Ensure volumes are mounted correctly and the frontend container can reach your host:

```bash
docker logs agentenv-frontend
```

Look for Vite startup messages showing the dev server is running.

### API Proxy 404 Errors

The nginx proxy requires the backend service to be running and accessible via Docker network:

```bash
docker compose ps agentenv-api
```

Ensure the `agentenv-api` container is healthy.

### Build Failures

Check that all source files are present and `pnpm-lock.yaml` is up to date:

```bash
# From project root
pnpm install
```

### Image Size Too Large

The production image should be ~50-100 MB. If larger:

1. Check `.dockerignore` is excluding `node_modules`, `dist`, etc.
2. Verify multi-stage build is using the `production` target
3. Ensure the `nginx:1.27-alpine` base image is being used

## Performance

### Build Times

- **Development**: ~30-60s (first build), ~5-10s (cached)
- **Production**: ~45-90s (first build), ~10-20s (cached)

### Runtime Performance

- **Development**: Vite HMR typically <100ms for changes
- **Production**: Static file serving with nginx is extremely fast

### Image Sizes

- **Development**: ~466 MB (includes all dev dependencies + source)
- **Production**: ~52 MB (nginx + static build only)

## Docker Compose Profiles

The main `docker-compose.yml` includes the frontend in development mode by default.

For production deployment, use the separate production compose file:

```bash
# Development (default)
docker compose up

# Production
docker compose -f docker/docker-compose.prod.yml up
```

## Integration with Backend

The frontend depends on the `agentenv-api` service. In both dev and prod modes:

1. Database starts and becomes healthy
2. Phoenix starts (depends on DB)
3. API starts (depends on Phoenix)
4. Frontend starts (depends on API)

The startup sequence ensures the frontend has access to a running API.

## Best Practices

1. **Always use named volumes for node_modules** in development to avoid conflicts
2. **Rebuild production images** when dependencies change
3. **Use `.dockerignore`** to minimize build context size
4. **Check health endpoints** after deployment
5. **Monitor nginx logs** for proxy errors: `docker logs agentenv-frontend`

## Additional Resources

- [Vite Documentation](https://vite.dev/)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [Docker Multi-Stage Builds](https://docs.docker.com/build/building/multi-stage/)
- [React Documentation](https://react.dev/)
