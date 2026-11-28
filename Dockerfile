# Stage 1: Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Enable corepack and activate Yarn Classic
RUN corepack enable && corepack prepare yarn@1.22.22 --activate

# Copy package manifests
COPY package.json yarn.lock .yarnrc ./

# Install all dependencies (including devDependencies required for Nuxt build)
RUN yarn install --frozen-lockfile

# Copy application source code
COPY . .

# Build arguments for runtimeConfig defaults
ARG API_BASE_URL=http://localhost:8001
ARG NUXT_API_URL=http://localhost:8001
ARG APP_URL=http://localhost:3000
ARG NUXT_SERVER_API_URL=http://app:8000
ENV NUXT_SERVER_API_URL=${NUXT_SERVER_API_URL}
ENV API_BASE_URL=${API_BASE_URL}
ENV NUXT_API_URL=${NUXT_API_URL}
ENV APP_URL=${APP_URL}
ENV NODE_ENV=production

# Build the Nuxt 3 application with Nitro
RUN yarn nuxt build

# Stage 2: Production runner stage
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000

# Use existing non-root user 'node'
USER node

# Copy compiled standalone Nitro server
COPY --from=builder --chown=node:node /app/.output ./.output

EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
