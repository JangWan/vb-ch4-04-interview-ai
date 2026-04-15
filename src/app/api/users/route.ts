import { NextResponse } from "next/server";
import { UserService } from "@/services/user-service";

/**
 * [POST] /api/users
 * 유저 등록 및 ID 발급
 */
export async function POST(request: Request) {
  try {
    const { name, phoneNumber } = await request.json();

    if (!name || !phoneNumber) {
      return NextResponse.json(
        { error: "이름과 전화번호는 필수입니다." },
        { status: 400 }
      );
    }

    const user = await UserService.registerUser(name, phoneNumber);
    return NextResponse.json(user);
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
