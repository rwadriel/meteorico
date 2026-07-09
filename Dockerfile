# Imagem de produção para o Easypanel (Next.js 16 + Prisma + SQLite)
FROM node:20-slim

WORKDIR /app

# openssl é exigido pelo engine do Prisma
RUN apt-get update -y \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# Instala dependências (inclui devDependencies para o build)
COPY package.json package-lock.json ./
RUN npm ci

# Copia o código e faz o build
COPY . .
RUN npx prisma generate && npm run build

# Diretório onde o banco SQLite fica (montar um Volume do Easypanel aqui)
RUN mkdir -p /app/data

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

# Na subida: aplica migrations -> cria admin/seed (idempotente) -> inicia o servidor
CMD ["sh", "-c", "npx prisma migrate deploy && (node prisma/seed.js || true) && npm run start"]
