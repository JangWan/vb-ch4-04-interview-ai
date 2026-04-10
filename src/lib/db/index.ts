import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import * as schema from "./schema";

/**
 * SQLite 데이터베이스 파일(sqlite.db)을 사용하여 Drizzle ORM 클라이언트를 생성합니다.
 * 면접 로그 및 사용자 정보를 영구 저장하는 용도로 사용됩니다.
 */
const sqlite = new Database("sqlite.db");
export const db = drizzle(sqlite, { schema });
