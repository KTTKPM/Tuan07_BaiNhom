FROM node:22.12.0-bookworm-slim

WORKDIR /app
COPY package*.json ./
RUN npm install -g npm@11.6.2 && npm ci && npm cache clean --force

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
