# Build it from the folder above: docker build -f core/Dockerfile .
FROM node:24-alpine AS build
WORKDIR /app
COPY core/package.json core/package-lock.json ./
RUN npm ci
COPY core/ ./
RUN npm run build && npm prune --omit=dev

# The page for links, which core serves at /shared. It is the same for every
# processor, so this stage runs on the one that builds.
FROM --platform=$BUILDPLATFORM node:24-alpine AS shared-page
WORKDIR /app/sdk
COPY sdk/package.json sdk/package-lock.json ./
RUN npm ci
COPY sdk/ ./
RUN npm run build
WORKDIR /app/ui
COPY ui/package.json ui/package-lock.json ./
RUN npm ci
COPY ui/ ./
RUN npm run build:shared

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY LICENSE ./
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=shared-page /app/ui/dist-shared ./shared-page
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]
