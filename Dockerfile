FROM node:20-alpine AS builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@latest --activate
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY scripts/ scripts/
COPY lib/ lib/
COPY artifacts/api-server/ artifacts/api-server/
RUN pnpm install --frozen-lockfile --filter @workspace/api-server
RUN pnpm --filter @workspace/api-server run build

FROM node:20-alpine AS runner
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@latest --activate
COPY --from=builder /app/artifacts/api-server/dist dist/
COPY --from=builder /app/artifacts/api-server/package.json ./
RUN pnpm install --production
EXPOSE 3000
CMD ["node", "--enable-source-maps", "dist/index.mjs"]
