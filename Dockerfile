# Dockerfile de Producción
FROM node:24-slim AS builder
WORKDIR /app

# Instalar dependencias de compilación para C++ (requeridas para better-sqlite3 si se compila desde el código)
# Nota: better-sqlite3 generalmente proporciona binarios precompilados, pero tener python3 y build-essential asegura que funcione siempre
RUN apt-get update && apt-get install -y python3 make g++ && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci

COPY . .

# Generar Prisma Client v7
RUN npx prisma generate

# Compilar Next.js
RUN npm run build

# Stage de Ejecución
FROM node:24-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV NEXT_TELEMETRY_DISABLED=1

# Copiar el build y dependencias de la etapa de compilación
COPY --from=builder /app ./

EXPOSE 3000

CMD ["npm", "run", "start"]
