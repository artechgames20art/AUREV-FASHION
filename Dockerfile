FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY frontend/package.json frontend/package-lock.json ./frontend/
RUN npm --prefix frontend ci

FROM deps AS build
COPY . .
RUN npm --prefix frontend run build

FROM node:22-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080
ENV DATABASE_PATH=/var/data/aurev.db
COPY --from=build /app ./
# NOTE: no VOLUME instruction here — Railway rejects it. Attach a Railway
# Volume with mount path /var/data in the dashboard instead.
EXPOSE 8080
CMD ["node", "deploy/start-all.js"]
