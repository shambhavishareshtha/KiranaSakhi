FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html tsconfig.json vite.config.ts ./
COPY public ./public
COPY src ./src
COPY server ./server
COPY scripts ./scripts
RUN npm run build

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production KIRANA_HOST=0.0.0.0 KIRANA_PORT=4183
RUN install -d -o node -g node /app/data
COPY --from=build /app/dist ./dist
COPY --from=build /app/server ./server
COPY --from=build /app/src/voice.mjs /app/src/voice-numbers.mjs ./src/
USER node
EXPOSE 4183
CMD ["node", "server/start.mjs"]

