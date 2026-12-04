FROM node:22-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y python3 make g++ curl && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev
COPY seed ./seed
COPY src ./src
ENV NODE_ENV=production
ENV PORT=8080
ENV DATABASE_PATH=/data/cms.sqlite
RUN mkdir -p /data && chown -R node:node /data /app
USER node
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD curl -fsS http://127.0.0.1:${PORT}/health || exit 1
CMD ["sh", "-c", "node src/seed.js && node src/server.js"]
