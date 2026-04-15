import { NextResponse } from "next/server";
import { InterviewService } from "@/services/interview-service";

/**
 * [POST] /api/interviews/init
 * 면접 세션 생성 및 장치 점검 결과 저장
 */
export async function POST(request: Request) {
  try {
    const { userId, deviceCheck } = await request.json();

    if (!userId || !deviceCheck) {
      return NextResponse.json(
        { error: "유저 ID와 장치 점검 결과는 필수입니다." },
        { status: 400 }
      );
    }

    const session = await InterviewService.initInterview(userId, deviceCheck);
    return NextResponse.json(session);
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
