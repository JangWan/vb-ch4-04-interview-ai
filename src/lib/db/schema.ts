import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

/**
 * 면접 지원자 정보를 저장하는 테이블입니다.
 */
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  phoneNumber: text("phone_number").notNull().unique(), // 연락처
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()), // 등록일
});

/**
 * 면접 진행 결과 및 대화 로그를 저장하는 테이블입니다.
 */
export const interviewResults = sqliteTable("interview_results", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").references(() => users.id), // 지원자 연결
  transcript: text("transcript").notNull(), // 대화 전체 로그 (JSON)
  score: integer("score"), // AI 평가 점수 (선택 사항)
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()), // 완료일
});
