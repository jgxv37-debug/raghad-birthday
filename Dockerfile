FROM node:20-alpine

WORKDIR /app
COPY server/package*.json ./
RUN npm ci --omit=dev
COPY server/. .

EXPOSE 8787
CMD ["npm", "start"]
