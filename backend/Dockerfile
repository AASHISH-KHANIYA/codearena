FROM node:20-alpine
RUN apk add --no-cache python3
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src/ ./src/
USER appuser
EXPOSE 4000
CMD ["node", "src/index.js"]
