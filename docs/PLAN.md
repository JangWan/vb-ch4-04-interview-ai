# 작업 계획

## [Step 6] 데이터 고도화 및 Drizzle 전환 실무 로드맵

### 1단계: 데이터베이스 스키마 수정 및 동기화

* **파일**: `src/lib/db/schema.ts`
* **주요 작업**:
  * `users` 테이블: `phoneNumber`의 `unique()` 제약 조건 제거.
  * `interview_results` 테이블: `deviceCheck` (JSON), `startTime` (Timestamp), `endTime` (Timestamp), `transcript` (JSON String) 필드 추가.
* **CLI 명령어**:

    ```bash
    pnpm drizzle-kit push
    ```

    > **Note**: SQLite DB 구조를 즉시 업데이트하여 변경 사항을 반영합니다.

### 2단계: 모듈화된 서비스 레이어 구축

* **파일**: `src/services/user-service.ts`, `src/services/interview-service.ts`
* **주요 작업**:
  * **User Service**: 유저 등록 및 고유 ID 발급 로직 구현.
  * **Interview Service**: 면접 세션 생성(`init`) 및 최종 결과(시간, 로그) 업데이트(`update`) 로직 구현.
* **설계 목표**: Next.js 의존성을 배제한 순수 비즈니스 로직 작성 (차후 백엔드 분리 대비).

### 3단계: RESTful API 엔드포인트 구현

* **파일**:
  * `src/app/api/users/route.ts`
  * `src/app/api/interviews/init/route.ts`
  * `src/app/api/interviews/[id]/route.ts`
* **주요 작업**: 서비스 레이어를 호출하는 3종 API 개발.
* **검증**: Postman 또는 Thunder Client를 통해 각 API의 입출력 명세(PRD 7.6 참조) 정상 작동 확인.

### 4단계: 클라이언트 세션 및 로컬 백업 로직 통합

* **파일**: `src/app/page.tsx`, `src/hooks/use-gemini-live.ts`
* **주요 작업**:
  * `localStorage`를 활용한 `currentStep`, `userId`, `interviewId` 전역 상태 동기화 로직 추가.
  * 면접 중 실시간 대화 발생 시 `localStorage`에 로그 백업(Sync) 기능 구현.
  * 새로고침 시 저장된 단계와 ID를 불러와 세션을 자동 복구하는 `useEffect` 추가.

### 5단계: 화면별 API 연동 및 데이터 영속성 완성

* **파일**: `EntryScreen`, `PrepScreen`, `InterviewScreen`
* **주요 작업**:
  * **Entry**: 등록 버튼 클릭 시 `userId` 확보.
  * **Prep**: 시작 버튼 클릭 시 점검 결과 저장 및 `interviewId` 확보.
  * **Interview**: 면접 종료 시 `PATCH` API 호출을 통한 일괄 저장 및 로컬 스토리지 클린업.
* **최종 검증**: 등록 → 점검 → 진행(새로고침 테스트) → 종료 후 DB에 최종 데이터가 정확히 남는지 확인.
