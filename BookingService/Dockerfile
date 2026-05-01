FROM node:20.19.0-bookworm-slim

WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY . .

ENV NODE_ENV=production
EXPOSE 8083

CMD ["node", "server.js"]
