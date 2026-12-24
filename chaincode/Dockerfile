FROM node:20-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY tsconfig.json index.ts ./
RUN npm run build && npm prune --omit=dev
USER node
EXPOSE 9999
CMD npm start -- --chaincode-address "$CORE_CHAINCODE_ADDRESS" --chaincode-id "$CORE_CHAINCODE_ID"