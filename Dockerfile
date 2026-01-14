# 1. Install dependencies
FROM 485497442574.dkr.ecr.us-west-2.amazonaws.com/node-18:18-alpine AS deps
WORKDIR /app

RUN corepack enable

COPY package.json yarn.lock* ./ 
RUN yarn install --frozen-lockfile

# 2. Build the application
FROM 485497442574.dkr.ecr.us-west-2.amazonaws.com/node-18:18-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN yarn build

# 3. Run the application
FROM 485497442574.dkr.ecr.us-west-2.amazonaws.com/node-18:18-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

# Copy the standalone output
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
# Copy the public and static assets
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000

CMD ["node", "server.js"]
