import { PrismaClient } from "@prisma/client"

const prismaClientSingleton = () => {
  const raw = process.env.DATABASE_URL
  if (!raw) return new PrismaClient()

  const url = new URL(raw)
  if (url.port === "6543" && url.hostname.endsWith(".pooler.supabase.com")) {
    // Supabase 트랜잭션 풀러에서는 요청 간 prepared statement를 재사용하지 않는다.
    url.searchParams.set("pgbouncer", "true")
    url.searchParams.set("statement_cache_size", "0")
    url.searchParams.set("connection_limit", "1")
    url.searchParams.set("sslmode", "require")
  }
  return new PrismaClient({ datasourceUrl: url.toString() })
}

declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>
}

const prisma = globalThis.prisma ?? prismaClientSingleton()

export default prisma;

if (process.env.NODE_ENV !== 'production') globalThis.prisma = prisma;
