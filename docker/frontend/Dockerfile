# syntax=docker/dockerfile:1

# =============================================================================
# Stage 1: Base - Node.js with pnpm
# =============================================================================
FROM node:22.12-alpine AS base

# Install pnpm via npm
RUN npm install -g pnpm@10.9.0

# Set working directory
WORKDIR /app

# =============================================================================
# Stage 2: Dependencies - Install all dependencies
# =============================================================================
FROM base AS dependencies

# Copy workspace configuration files
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY .npmrc ./

# Copy client package files
COPY app/ts/client/package.json ./app/ts/client/

# Install dependencies with frozen lockfile
RUN pnpm install --frozen-lockfile

# =============================================================================
# Stage 3: Builder - Build production bundle
# =============================================================================
FROM dependencies AS builder

# Copy biome configuration for build process
COPY biome.json ./

# Copy all client source code
COPY app/ts/client ./app/ts/client

# Set production environment for build
ENV NODE_ENV=production

# Build the application
WORKDIR /app/app/ts/client
RUN pnpm run build

# =============================================================================
# Stage 4: Production - Nginx serving static files
# =============================================================================
FROM nginx:1.27-alpine AS production

# Copy nginx configuration
COPY docker/frontend/nginx.conf /etc/nginx/nginx.conf

# Copy built static files from builder
COPY --from=builder /app/app/ts/client/dist /usr/share/nginx/html

# Expose port 80
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost/health || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]

# =============================================================================
# Stage 5: Development - Dev server with HMR
# =============================================================================
FROM dependencies AS development

# Copy all source files
COPY biome.json ./
COPY app/ts/client ./app/ts/client

# Set development environment
ENV NODE_ENV=development

# Expose Vite dev server port
EXPOSE 5173

# Set working directory to client
WORKDIR /app/app/ts/client

# Start development server
CMD ["pnpm", "run", "dev", "--host", "0.0.0.0"]
