FROM node:22-bookworm-slim
WORKDIR /app
RUN npm install -g pnpm@10.34.10
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
ENV NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_WEB_ORIGIN=http://localhost:3001
COPY . .
RUN pnpm build
USER node
CMD ["node","node_modules/next/dist/bin/next","start","-H","0.0.0.0","-p","3001"]
