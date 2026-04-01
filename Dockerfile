# Build stage
FROM node:20-slim AS builder

WORKDIR /app

# Install build dependencies for sqlite3
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

# Production stage
FROM node:20-slim

WORKDIR /app

# Install production dependencies only
COPY package*.json ./
RUN npm install --omit=dev

# Copy built assets and server
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server.ts ./
COPY --from=builder /app/.env.example ./.env

# Install tsx to run the server
RUN npm install -g tsx

# Create uploads directory
RUN mkdir -p public/uploads

EXPOSE 3000

ENV NODE_ENV=production
ENV PORT=3000

CMD ["tsx", "server.ts"]
