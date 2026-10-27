FROM node:22-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y python3 make g++ && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev
COPY seed ./seed
COPY src ./src
ENV NODE_ENV=production
ENV PORT=8080
ENV DATABASE_PATH=/home/site/wwwroot/data/cms.sqlite
RUN mkdir -p /home/site/wwwroot/data
CMD ["sh", "-c", "node src/seed.js && node src/server.js"]
