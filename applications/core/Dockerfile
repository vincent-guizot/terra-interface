FROM node:22-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
COPY applications/core/package.json ./applications/core/
COPY applications/console/package.json ./applications/console/
RUN npm ci --workspace=applications/core
COPY applications/core/prisma ./applications/core/prisma
WORKDIR /app/applications/core
RUN npm run prisma:generate
COPY applications/core/src ./src
EXPOSE 4000
CMD ["npm", "start"]
