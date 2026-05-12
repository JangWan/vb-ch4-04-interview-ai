import { db } from "@/lib/db";
import { interviewResults } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { type DeviceCheck, type ChatMessage } from "@/types";

/**
 * 면접 세션 관련 비즈니스 로직을 처리하는 서비스입니다.
 */
export const InterviewService = {
  /**
   * 새로운 면접 세션을 생성합니다. (장치 점검 결과 포함)
   */
  async initInterview(userId: number, deviceCheck: DeviceCheck) {
    try {
      const [newSession] = await db
        .insert(interviewResults)
        .values({
          userId,
          deviceCheck: JSON.stringify(deviceCheck),
          transcript: JSON.stringify([]), // 초기 빈 대화 로그
        })
        .returning();

      return newSession;
    } catch (error) {
      console.error("Interview session initialization failed:", error);
      throw new Error("면접 세션을 생성하는 데 실패했습니다.");
    }
  },

  /**
   * 면접 종료 시 최종 결과(시간, 로그)를 업데이트합니다.
   */
  async updateInterviewResult(
    interviewId: number,
    data: {
      transcript: ChatMessage[];
      startTime?: Date;
      endTime?: Date;
      score?: number;
      evaluation?: string;
    }
  ) {
    try {
      const updateData: Partial<typeof interviewResults.$inferInsert> = {};
      
      if (data.transcript) {
        updateData.transcript = JSON.stringify(data.transcript);
      }
      if (data.startTime) {
        updateData.startTime = data.startTime;
      }
      if (data.endTime) {
        updateData.endTime = data.endTime;
      }
      if (data.score !== undefined) {
        updateData.score = data.score;
      }
      if (data.evaluation) {
        updateData.evaluation = data.evaluation;
      }

      const [updatedSession] = await db
        .update(interviewResults)
        .set(updateData)
        .where(eq(interviewResults.id, interviewId))
        .returning();

      return updatedSession;
    } catch (error) {
      console.error("Failed to update interview result:", error);
      throw new Error("면접 결과를 업데이트하는 데 실패했습니다.");
    }
  },

  /**
   * ID로 면접 결과를 조회합니다.
   */
  async getInterviewById(id: number) {
    try {
      const [session] = await db
        .select()
        .from(interviewResults)
        .where(eq(interviewResults.id, id));
      
      if (!session) return null;

      // JSON 파싱 후 반환
      return {
        ...session,
        deviceCheck: JSON.parse(session.deviceCheck as string) as DeviceCheck,
        transcript: JSON.parse(session.transcript as string) as ChatMessage[],
      };
    } catch (error) {
      console.error("Failed to fetch interview session:", error);
      throw new Error("면접 정보를 가져오는 데 실패했습니다.");
    }
  },
};
