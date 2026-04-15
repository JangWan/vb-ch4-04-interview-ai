import { NextResponse } from "next/server";
import { InterviewService } from "@/services/interview-service";

/**
 * [GET] /api/interviews/[id]
 * 특정 면접 세션 상세 조회
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const interviewId = parseInt(id);

    if (isNaN(interviewId)) {
      return NextResponse.json(
        { error: "유효하지 않은 면접 ID입니다." },
        { status: 400 }
      );
    }

    const session = await InterviewService.getInterviewById(interviewId);
    if (!session) {
      return NextResponse.json(
        { error: "면접 정보를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    return NextResponse.json(session);
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}

/**
 * [PATCH] /api/interviews/[id]
 * 면접 로그 및 결과 업데이트
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const interviewId = parseInt(id);

    if (isNaN(interviewId)) {
      return NextResponse.json(
        { error: "유효하지 않은 면접 ID입니다." },
        { status: 400 }
      );
    }

    const body = await request.json();
    
    // 데이터 형식 변환 (문자열 날짜를 Date 객체로)
    if (body.startTime) body.startTime = new Date(body.startTime);
    if (body.endTime) body.endTime = new Date(body.endTime);

    const updatedSession = await InterviewService.updateInterviewResult(
      interviewId,
      body
    );

    return NextResponse.json(updatedSession);
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
