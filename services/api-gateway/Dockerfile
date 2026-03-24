# syntax=docker/dockerfile:1
FROM node:20-alpine AS builder

WORKDIR /app

# Copy root package files for monorepo context
COPY package.json package-lock.json ./
COPY services/api-gateway/package.json ./services/api-gateway/

# Install all dependencies
RUN npm ci --workspace=services/api-gateway

# Copy source
COPY services/api-gateway ./services/api-gateway

# Build TypeScript
WORKDIR /app/services/api-gateway
RUN npm run build

# --- Production stage ---
FROM node:20-alpine AS runner

WORKDIR /app

# Copy only production deps
COPY package.json package-lock.json ./
COPY services/api-gateway/package.json ./services/api-gateway/
RUN npm ci --workspace=services/api-gateway --omit=dev

# Copy compiled output
COPY --from=builder /app/services/api-gateway/dist ./services/api-gateway/dist

WORKDIR /app/services/api-gateway

EXPOSE 3000

CMD ["node", "dist/index.js"]
