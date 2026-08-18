FROM node:24-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY server.js ./
COPY scripts ./scripts
COPY public ./public

EXPOSE 4000

CMD ["node", "server.js"]
