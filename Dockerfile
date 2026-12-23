FROM node:24.24.0-alpine AS build
WORKDIR /src

ARG BASE_PATH=/
ENV BASE_PATH=$BASE_PATH

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build && npm prune --omit=dev

FROM ghcr.io/novariiks/node:24@sha256:1358b5eba9e6a28d22b27370b7c32ca2a8f5fe83879445978801405a5616d9dd
WORKDIR /app

ARG BASE_PATH=/
ENV BASE_PATH=$BASE_PATH
ENV PORT=8000

COPY --from=build /src/package.json /src/server.js ./
COPY --from=build /src/node_modules ./node_modules
COPY --from=build /src/dist ./dist

EXPOSE 8000

CMD ["node", "server.js"]
