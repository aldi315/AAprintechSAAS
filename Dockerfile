FROM node:22-alpine AS base
# Check https://github.com/nodejs/docker-node/tree/b4117f9333da4138b03a546ec926ef50a31506c3#nodealpine to understand why libc6-compat might be needed.
RUN apk add --no-cache libc6-compat

# Install dependencies only when needed
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# NEXT_PUBLIC_* values are inlined into the bundle (client AND server/middleware)
# at build time, so they are build args, not runtime env. Rebuild to change them.
ARG NEXT_PUBLIC_ROOT_DOMAIN=saas.aaprintech.com
ARG NEXT_PUBLIC_APP_URL=https://saas.aaprintech.com
ARG NEXT_PUBLIC_SALES_WHATSAPP=
ARG NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co
ENV NEXT_PUBLIC_ROOT_DOMAIN=$NEXT_PUBLIC_ROOT_DOMAIN \
    NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL \
    NEXT_PUBLIC_SALES_WHATSAPP=$NEXT_PUBLIC_SALES_WHATSAPP \
    NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL \
    NEXT_TELEMETRY_DISABLED=1

# Generate prisma client
RUN npx prisma generate

# Server-only secrets are runtime env; placeholders only let modules load during build.
RUN SUPABASE_SERVICE_ROLE_KEY=build-placeholder NEXTAUTH_SECRET=build-placeholder npm run build

# Prisma CLI for `migrate deploy` at container start (not part of the Next.js standalone output)
FROM base AS migrator
WORKDIR /migrate
# Same security overrides as package.json; prisma 7.10.1 pins vulnerable versions of both.
RUN npm init -y >/dev/null \
  && npm pkg set 'overrides.effect=^3.22.1' 'overrides.mysql2=^3.25.0' \
  && npm install --no-audit --no-fund prisma@7.10.1 dotenv@17.4.2
COPY prisma ./prisma
COPY prisma.config.ts ./

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

# Set the correct permission for prerender cache
RUN mkdir .next && chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=migrator /migrate /migrate

COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN sed -i 's/\r$//' /usr/local/bin/docker-entrypoint.sh && chmod +x /usr/local/bin/docker-entrypoint.sh

USER nextjs

EXPOSE 3000

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "server.js"]
