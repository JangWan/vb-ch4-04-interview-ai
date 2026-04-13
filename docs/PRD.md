# [PRD] AI Interview Program: Gemini Live 기반 실시간 면접 시스템 (Comprehensive Guide v3.0)

## 1. 프로젝트 개요 및 핵심 원칙
- **목적**: Gemini Live API를 활용하여 1초 미만의 지연 시간(Low Latency)을 가진 실시간 오디오-대-오디오 AI 면접 서비스 구축.
- **개발 철학**: 
  - **Zero-Lag**: 메인 스레드 간섭 없이 오디오 연산을 수행.
  - **High-Fidelity**: 갤럭시 One UI 스타일의 정교한 인터랙션과 실시간 Waveform 제공.
  - **Data-Driven**: Drizzle ORM을 활용한 정규화된 데이터 관리.

---

## 2. 상세 기술 스택 및 패키지 명세 (Dependency Guide)

| 패키지명 | 버전 | 용도 및 핵심 설명 |
| :--- | :--- | :--- |
| **next** | 16.2.2 | React 19을 지원하는 최신 App Router 프레임워크. SSR 및 API Route 활용. |
| **react / react-dom** | 19.2.4 | 최신 React 런타임. 안정적인 훅(Hooks) 사용. |
| **@google/genai** | 1.49.0 | Gemini Live API와의 실시간 WebSocket 통신을 위한 구글 공식 SDK. |
| **motion** | 12.38.0 | (기존 framer-motion) 모든 UI 전환 및 보이스 비주얼라이저의 부드러운 애니메이션 담당. |
| **tailwind-variants** | 3.2.2 | (기존 clsx/tw-merge 대체) 조건부 스타일링을 위한 타입 안정성 확보 및 성능 최적화. |
| **drizzle-orm / kit** | 0.45.2+ | SQLite DB와의 상호작용을 위한 차세대 TypeScript ORM. 스키마 관리와 마이그레이션 전담. |
| **lucide-react** | 1.8.0 | 프로젝트 전반에 사용되는 고해상도 SVG 아이콘 라이브러리. |

---

## 3. 핵심 동작 프로세스 및 기술 노하우 (Anti-Mistake Guide)

### **3.1 오디오 전처리 (AudioWorklet & PCM16)**
**[주의]** 메인 스레드에서 직접 오디오 데이터를 가공하면 화면 애니메이션 발생 시 소리가 뚝뚝 끊깁니다.
- **동작**: `public/audio-processor.js`가 별도의 스레드에서 돌아가며 128개 샘플씩 데이터를 처리함.
- **데이터 변환**: 브라우저의 `Float32` 데이터를 Gemini가 요구하는 `Int16 (PCM16, 16kHz)`로 실시간 변환하여 전송.
- **볼륨 감도**: RMS 연산 시 `Math.min(1, rms * 5)` 공식을 적용하여 시각적 파동의 감도를 조절함.

### **3.2 브라우저 Autoplay 정책 대응**
**[주의]** 사용자의 명시적인 클릭 없이 `AudioContext`를 시작하면 `suspended` 상태로 멈춰 소리가 나지 않습니다.
- **해결**: 면접 시작 버튼(`connect` 함수 실행 시점)에서 `AudioContext.resume()`을 반드시 호출하여 오디오 그래프를 활성화함.

### **3.3 Gemini Live 인터랙션 (Barge-in)**
- **동작**: AI가 말하는 도중 사용자 발화가 감지되면 즉시 AI 재생을 중단(`player.interrupt()`)하고 청취 모드로 전환.
- **STT 피드백**: 모델로부터 오는 `inputTranscription`과 `outputTranscription`을 실시간으로 화면에 렌더링.

---

## 4. 데이터 스키마 상세 설계 (Drizzle ORM)

### **4.1 테이블 구조 및 관계**
데이터의 무결성과 확장성을 위해 지원자 정보와 면접 결과를 분리하여 설계합니다.

```typescript
// 1. users (지원자 정보 테이블)
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),                 // 지원자 이름
  phoneNumber: text("phone_number").notNull().unique(), // 고유 식별값 (연락처)
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// 2. interview_results (면접 결과 테이블)
export const interviewResults = sqliteTable("interview_results", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").references(() => users.id), // users 테이블과 외래키 연결
  
  // 대화 로그: Array<{role: 'ai'|'user', text: string, timestamp: string}> 형태의 JSON
  transcript: text("transcript").notNull(), 
  
  evaluation: text("evaluation"), // AI가 분석한 상세 피드백 내용 (7단계용)
  score: integer("score"),        // AI가 부여한 종합 점수 (0-100) (7단계용)
  
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});
```

---

## 5. 최신 AI 면접관 페르소나 (System Instruction)
현재 `interview-screen.tsx`에 적용된 최신 설정입니다.

> **Role**: 15년 차 시니어 소프트웨어 엔지니어 겸 기술 면접관
> **핵심 동작 규칙**:
> 1. **답변 누락 체크**: 질문에 포함된 모든 항목이 답변되었는지 리스트를 만들어 대조함.
> 2. **재질문**: 누락된 항목이 있다면 절대로 다음 주제로 넘어가지 않고 구체적으로 다시 질문함.
> 3. **단계별 진행**: 모든 항목의 답변이 완료된 것이 확인되었을 때만 다음 질문으로 이동.
> 4. **자연스러운 리액션**: "아, 그렇군요", "이해했습니다" 등의 추임새를 사용하되 한국어로만 대화함.

---

## 6. 디자인 시스템 및 레이아웃 가이드

### **6.1 Minimal Gray 시스템 (Phase 2 확정)**
본 프로젝트는 **'Minimal Gray'** 팔레트와 **Glassmorphism**을 기반으로 전문성과 현대적 감각을 전달합니다.

- **Color**: `zinc-50`(배경), `zinc-900`(텍스트), `zinc-300/40`(구분선), `white/10 + blur`(유리 질감).
- **Typography**: `font-black` (헤드라인), `tracking-tighter`.
- **Animation**: 부드러운 반응을 위한 **Spring Physics** 및 깊이감을 위한 **Parallax** 적용.

### **6.2 공통 UI 레이아웃 구조 (Standard Layout)**
히어로(메인) 화면을 제외한 모든 화면(정보 입력, 장치 점검, 본 면접, 결과 확인)은 이질감 없는 연속성을 위해 아래의 3단 구조를 엄격히 준수합니다.

1. **상단 영역 (Header)**:
   - **왼쪽**: 프로젝트 명칭(AI Interview Expert) 및 현재 세션 상태(Live/Offline Indicator).
   - **오른쪽**: 현재 단계에서 필요한 핵심 기능 버튼(설정, 종료, 다음 단계 등) 배치.
   - **스타일**: `bg-white`, `border-b`, 고정 높이 유지.
2. **중앙 영역 (Main Content)**:
   - **구조**: `flex-1`, `max-w-[1400px]`, `mx-auto`, `p-8`.
   - **내용**: 각 단계의 핵심 컨텐츠(키패드, 체크리스트, 면접 피드 등)를 대칭 혹은 그리드 형태로 배치.
   - **스크롤**: 컨텐츠가 넘칠 경우 이 영역 내에서만 내부 스크롤 발생.
3. **하단 영역 (Footer)**:
   - **내용**: 카피라이트, 만든 이 정보, 혹은 보조적인 안내 문구 배치.
   - **스타일**: 은은한 `text-zinc-400`, `text-[10px]`, 중앙 정렬.

---

## 7. 기능 구현 로드맵 단계별 진행 상황

### **[완료] 1~5단계: UI 및 코어 엔진 개발**
- [x] Next.js 16 + React 19 환경 및 다크 글래스 테마 구축.
- [x] 갤럭시 스타일 키패드 및 오디오 인터랙션 최적화.
- [x] `AudioWorklet` 기반 PCM16 변환 및 저지연 스트리밍 성공.
- [x] Gemini Live API 연동 및 실시간 대화/STT 구현 완료.

### **[진행 예정] 6단계: 데이터 고도화 및 Drizzle 전환 (상세 계획)**
**목표**: 지원자 식별부터 면접 종료 후 데이터 영구 보관까지의 전체 파이프라인 구축.

1. **스키마 고도화 (Refining Schema)**:
   - `src/lib/db/schema.ts` 수정: `users` 테이블에 `name` 필드 추가, `interviewResults`에 `evaluation` 필드 추가.
   - `drizzle-kit push`를 통해 SQLite DB 구조 업데이트.
2. **지원자 등록/조회 API 구현**:
   - `POST /api/users`: 키패드로 입력받은 이름과 전화번호를 기반으로 신규 등록하거나 기존 ID를 반환하는 로직 구현.
3. **면접 데이터 저장 로직**:
   - `useGeminiLive` 훅의 `transcript` 상태(대화 목록)를 JSON 문자열로 변환하는 유틸리티 작성.
   - 면접 종료(`onEnd`) 시점에 `POST /api/interviews/save`를 호출하여 전체 대화 내역 저장.
4. **Step 7 대비 설계**:
   - 저장 시 `score`와 `evaluation`은 우선 `null`로 저장하되, 7단계에서 동일한 `id`의 레코드를 `UPDATE` 할 수 있도록 설계.

### **[예정] 7단계: AI 종합 평가 및 피드백 생성**
- **로직**: 면접 종료 후 저장된 `transcript` 전체를 Gemini 1.5 Pro 모델에게 전달하여 분석.
- **결과**: 평가 점수(score)와 강점/보완점(evaluation)을 추출하여 DB 업데이트 후 사용자에게 리포트 제공.

---

## 8. 처음부터 다시 개발할 때의 필수 체크리스트
1. **API Key 보안**: 반드시 `.env.local`에서 관리하며 `NEXT_PUBLIC_` 접두사를 확인하십시오.
2. **오디오 경로**: `public/audio-processor.js`가 반드시 존재해야 하며 경로가 `/audio-processor.js`로 정확히 지정되어야 합니다.
3. **샘플링 레이트**: 모든 오디오 입출력은 **16000Hz**로 통일해야 Gemini가 정확히 인식합니다.
4. **상태 관리**: AI가 말하는 중에는 마이크 입력을 뮤트하거나 UI를 적절히 제어하여 에코 현상을 방지하십시오.

---

**[Change Analysis Report (UI Layout Guide Update)]**
- **Root cause**: 히어로 화면 이후의 각 단계별 화면들이 통일된 레이아웃 구조를 가져야 사용자 경험의 일관성을 확보할 수 있음.
- **Change**: 
  - `docs/PRD.md`에 '6.2 공통 UI 레이아웃 구조' 섹션 추가.
  - 상단(Header), 중앙(Main), 하단(Footer)의 역할과 스타일 가이드 정의.
  - `InterviewScreen`의 성공적인 레이아웃 형식을 프로젝트 표준으로 격상.
- **Verification**: 현재 `interview-screen.tsx`의 구조와 일치하며, 향후 개발될 결과 화면 등의 가이드라인으로 적합함 확인.
