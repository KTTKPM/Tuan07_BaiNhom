FROM node:20.19.0-bookworm-slim AS base

WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY . .

ENV NODE_ENV=production
EXPOSE 8081

CMD ["node", "src/app.js"]
