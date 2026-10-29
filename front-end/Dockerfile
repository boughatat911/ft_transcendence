FROM node:20.12-alpine AS base

WORKDIR /app

COPY package.json .
COPY package-lock.json* .

RUN npm install

COPY . .

RUN npm run build

# Production image – use a smaller runtime
FROM node:20.12-alpine AS runner
WORKDIR /app

COPY --from=base /app/.next ./.next
COPY --from=base /app/public ./public
COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/package.json ./package.json
COPY --from=base /app/next.config.ts ./next.config.ts

EXPOSE 3000

CMD ["sh", "-c", "npm start"]