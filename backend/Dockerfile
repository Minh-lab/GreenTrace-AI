FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app/backend
RUN npm install -g pnpm@10.34.10
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY prisma prisma
RUN pnpm generate
COPY . .
RUN pnpm build
USER node
CMD ["sh","-c","pnpm migrate && exec node dist/src/main.js"]
