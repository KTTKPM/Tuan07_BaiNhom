FROM node:20.19.0-bookworm-slim

WORKDIR /app
COPY package*.json ./
RUN npm ci && npm cache clean --force

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
