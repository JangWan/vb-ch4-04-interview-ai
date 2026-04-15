import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

/**
 * 면접 지원자 정보를 저장하는 테이블입니다.
 */
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(), // 지원자 이름
  phoneNumber: text("phone_number").notNull(), // 연락처 (중복 등록 허용 - 매번 신규 userId 발급)
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()), // 등록일
});

/**
 * 면접 진행 결과 및 대화 로그를 저장하는 테이블입니다.
 */
export const interviewResults = sqliteTable("interview_results", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").references(() => users.id), // 지원자 연결

  // 장치 점검 결과: { mic: boolean, speaker: boolean, camera: boolean, env: boolean } JSON
  deviceCheck: text("device_check").notNull(),

  // 대화 로그: Array<{role: 'ai'|'user', text: string, timestamp: string}> 형태의 JSON 문자열
  transcript: text("transcript").notNull(),

  startTime: integer("start_time", { mode: "timestamp" }), // 면접 시작 시각
  endTime: integer("end_time", { mode: "timestamp" }), // 면접 종료 시각

  evaluation: text("evaluation"), // AI가 분석한 상세 피드백 내용 (7단계용)
  score: integer("score"), // AI가 부여한 종합 점수 (0-100) (7단계용)

  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()), // 세션 생성일
});
