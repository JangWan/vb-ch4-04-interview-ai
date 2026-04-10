import { defineConfig } from "drizzle-kit";

/**
 * Drizzle ORM 및 Drizzle Kit 설정을 위한 구성 파일입니다.
 * 로컬 개발 환경에서는 SQLite(sqlite.db)를 사용하여 면접 기록을 관리합니다.
 */
export default defineConfig({
  schema: "./src/lib/db/schema.ts", // 데이터베이스 스키마 정의 위치
  out: "./src/lib/db/migrations",    // 마이그레이션 파일 저장 위치
  dialect: "sqlite",                // SQLite 데이터베이스 사용
  dbCredentials: {
    url: "sqlite.db",               // 로컬 DB 파일 경로
  },
});
