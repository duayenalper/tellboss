FROM node:24-bookworm-slim
ARG RELEASE_SHA
LABEL org.opencontainers.image.revision=$RELEASE_SHA
WORKDIR /app
RUN --mount=type=secret,id=build_ca \
    if [ -f /run/secrets/build_ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/build_ca; fi; \
    apt-get update && apt-get install -y --no-install-recommends ca-certificates openssl && rm -rf /var/lib/apt/lists/* \
    && npm install --global pnpm@11.25.0
RUN mkdir -p /alerts && chown node:node /app /alerts
USER node
COPY --chown=node:node . .
RUN --mount=type=secret,id=build_ca,uid=1000,gid=1000 \
    if [ -f /run/secrets/build_ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/build_ca; fi; \
    pnpm install --frozen-lockfile && pnpm db:generate && pnpm build
ENV NODE_ENV=production BUILT_RELEASE_SHA=$RELEASE_SHA
