import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

/**
 * 유저 관련 비즈니스 로직을 처리하는 서비스입니다.
 */
export const UserService = {
  /**
   * 새로운 유저를 등록하거나 기존 유저 정보를 반환합니다.
   * (PRD 정책에 따라 연락처 중복을 허용하며 매번 새로운 유저 레코드를 생성합니다.)
   */
  async registerUser(name: string, phoneNumber: string) {
    try {
      const [newUser] = await db
        .insert(users)
        .values({
          name,
          phoneNumber,
        })
        .returning();

      return newUser;
    } catch (error) {
      console.error("User registration failed:", error);
      throw new Error("유저 등록에 실패했습니다.");
    }
  },

  /**
   * ID로 유저를 조회합니다.
   */
  async getUserById(id: number) {
    try {
      const [user] = await db.select().from(users).where(eq(users.id, id));
      return user || null;
    } catch (error) {
      console.error("Failed to fetch user:", error);
      throw new Error("유저 정보를 가져오는 데 실패했습니다.");
    }
  },
};
