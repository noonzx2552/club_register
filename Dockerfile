FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN mkdir -p public
RUN npm run build && npx tsc --noEmit && npx tsc scripts/seed.ts --outDir dist --target es2022 --module esnext --moduleResolution bundler --esModuleInterop --skipLibCheck
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup -S app && adduser -S app -G app
COPY --from=builder --chown=app:app /app/.next/standalone ./
COPY --from=builder --chown=app:app /app/.next/static ./.next/static
COPY --from=builder --chown=app:app /app/public ./public
COPY --from=builder --chown=app:app /app/dist/scripts/seed.js ./scripts/seed.js
COPY --from=builder --chown=app:app /app/dist/src ./src
COPY --from=builder --chown=app:app /app/.next/standalone/node_modules ./node_modules
COPY --from=deps --chown=app:app /app/node_modules/bcryptjs ./node_modules/bcryptjs
USER app
EXPOSE 3000
CMD ["node","server.js"]
