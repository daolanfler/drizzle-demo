# Production image with PM2
FROM node:20-alpine AS base

WORKDIR /app

# Install pnpm
RUN corepack enable && corepack prepare pnpm@9.0.0 --activate

# Copy workspace files
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY apps/server/package.json apps/server/package.json

# Install only server deps
RUN pnpm install --filter server... --prod=false

# Copy source
COPY apps/server apps/server

WORKDIR /app/apps/server

# Build
RUN pnpm build

# PM2 runtime
RUN pnpm add pm2 -w

EXPOSE 3000
CMD ["pnpm", "exec", "pm2-runtime", "ecosystem.config.cjs"]

