import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import * as schema from "./schema";

/**
 * LibSQL 클라이언트를 사용하여 SQLite 데이터베이스에 연결합니다.
 * 로컬 파일(sqlite.db)을 드라이버로 사용하며, 네이티브 바인딩 이슈가 적어 안정적입니다.
 */
const client = createClient({ url: "file:sqlite.db" });
export const db = drizzle(client, { schema });
