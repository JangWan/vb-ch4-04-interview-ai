# [PRD] AI Interview Program: Gemini Live 기반 실시간 면접 시스템 (Comprehensive Guide v3.0)

## 1. 프로젝트 개요 및 핵심 원칙

- **목적**: Gemini Live API를 활용하여 1초 미만의 지연 시간(Low Latency)을 가진 실시간 오디오-대-오디오 AI 면접 서비스 구축.
- **개발 철학**: 
  - **Zero-Lag**: 메인 스레드 간섭 없이 오디오 연산을 수행.
  - **High-Fidelity**: 갤럭시 One UI 스타일의 정교한 인터랙션과 실시간 Waveform 제공.
  - **Data-Driven**: Drizzle ORM을 활용한 정규화된 데이터 관리.

---

## 2. 상세 기술 스택 및 패키지 명세 (Dependency Guide)


| 패키지명                  | 버전      | 용도 및 핵심 설명                                                  |
| --------------------- | ------- | ----------------------------------------------------------- |
| **next**              | 16.2.2  | React 19을 지원하는 최신 App Router 프레임워크. SSR 및 API Route 활용.     |
| **react / react-dom** | 19.2.4  | 최신 React 런타임. 안정적인 훅(Hooks) 사용.                             |
| **@google/genai**     | 1.49.0  | Gemini Live API와의 실시간 WebSocket 통신을 위한 구글 공식 SDK.           |
| **motion**            | 12.38.0 | (기존 framer-motion) 모든 UI 전환 및 보이스 비주얼라이저의 부드러운 애니메이션 담당.    |
| **tailwind-variants** | 3.2.2   | (기존 clsx/tw-merge 대체) 조건부 스타일링을 위한 타입 안정성 확보 및 성능 최적화.      |
| **drizzle-orm / kit** | 0.45.2+ | SQLite DB와의 상호작용을 위한 차세대 TypeScript ORM. 스키마 관리와 마이그레이션 전담. |
| **lucide-react**      | 1.8.0   | 프로젝트 전반에 사용되는 고해상도 SVG 아이콘 라이브러리.                           |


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

## 4. 데이터 스키마 (Drizzle ORM)

Airtable 방식에서 로컬 직접 관리 방식으로 변경된 최신 스키마입니다.

```typescript
// users: 지원자 등록 정보
phoneNumber: text("phone_number").notNull().unique()
createdAt: timestamp("created_at")

// interview_results: 면접 로그 및 AI 분석 결과
userId: integer("user_id").references(() => users.id)
transcript: text("transcript").notNull() // JSON 형태로 대화 전체 저장
score: integer("score") // AI 정량적 평가
```

---

## 5. 최신 AI 면접관 페르소나 (System Instruction)

현재 `interview-screen.tsx`에 적용된 최신 설정입니다.

> **Role**: 15년 차 시니어 소프트웨어 엔지니어 겸 기술 면접관
> **핵심 동작 규칙**:
>
> 1. **답변 누락 체크**: 질문에 포함된 모든 항목이 답변되었는지 리스트를 만들어 대조함.
> 2. **재질문**: 누락된 항목이 있다면 절대로 다음 주제로 넘어가지 않고 구체적으로 다시 질문함.
> 3. **단계별 진행**: 모든 항목의 답변이 완료된 것이 확인되었을 때만 다음 질문으로 이동.
> 4. **자연스러운 리액션**: "아, 그렇군요", "이해했습니다" 등의 추임새를 사용하되 한국어로만 대화함.

---

## 6. 기능 구현 로드맵 단계별 진행 상황

### **1단계: 환경 설정 및 레이아웃 (완료)**

- Next.js 16 최신 런타임 구성 및 `motion` 애니메이션 라이브러리 도입.
- 다크 글래스 모피즘(Dark Glassmorphism) 테마 확정.

### **2단계: 정보 입력 및 온보딩 (완료)**

- 갤럭시 3x4 키패드 UI 구현 및 `010-XXXX-XXXX` 자동 하이픈 로직 개발.
- 번호 등록 성공 시 로컬 스토리지 연동 및 초기 진입 애니메이션 구현.

### **3단계: 오디오 엔진 구축 (완료)**

- **중요**: `AudioStreamer`, `AudioPlayer` 클래스 설계.
- `AudioWorklet`을 이용한 저지연 PCM16 인코더/디코더 구현.
- 실시간 볼륨 수치를 활용한 `MicPulse` 시각화 컴포넌트 개발.

### **4단계: Gemini Live API 연동 (완료)**

- `@google/genai`를 활용한 실시간 WebSocket 세션 관리.
- `transcription` 데이터 수신 및 `activeAiText`, `activeUserText` 실시간 동기화.
- 인터럽트 감지 및 오디오 큐 관리 로직 안정화.

### **5단계: 실시간 면접 UX 개발 (완료)**

- 면접관-면접자 간의 대화 버블 UI 및 타임라인 정렬.
- 수동/자동 답변 종료 시그널 제어 로직 구현.
- 마이크 권한 체크 및 `MediaDevices` 접근 안정화.

### **6단계: 데이터 고도화 및 Drizzle 전환 (진행 중)**

- `drizzle-kit` 설정 및 `schema.ts` 정의 완료.
- **남은 작업**: 면접 종료 시 DB에 세션 데이터를 `INSERT`하는 API 엔드포인트 구현.

### **7단계: 폴리싱 및 AI 평가 (예정)**

- 면접 종료 후 전체 로그를 Gemini에게 분석 요청하여 점수 및 피드백 생성.
- 다양한 해상도(모바일 포함)에서의 UI 최적화 및 최종 QA.

---

## 7. 처음부터 다시 개발할 때의 필수 체크리스트

1. **API Key 보안**: 반드시 `.env.local`에서 관리하며 `NEXT_PUBLIC_` 접두사를 확인하십시오.
2. **오디오 경로**: `public/audio-processor.js`가 반드시 존재해야 하며 경로가 `/audio-processor.js`로 정확히 지정되어야 합니다.
3. **샘플링 레이트**: 모든 오디오 입출력은 **16000Hz**로 통일해야 Gemini가 정확히 인식합니다.
4. **상태 관리**: AI가 말하는 중에는 마이크 입력을 뮤트하거나 UI를 적절히 제어하여 에코 현상을 방지하십시오.

---

**[Change Analysis Report (Final PRD Re-construction)]**

- **Root cause**: 재개발 시 동일한 시행착오 방지 및 소스 코드의 모든 최신 구현 사항(Persona, Schema, Worklet logic) 동기화 필요.
- **Change**: 
  - 패키지별 상세 용도 설명 추가.
  - 단계별 진행 내역 구체화.
  - 실제 코드에 적용된 시스템 프롬프트(Persona) 최신화.
  - 오디오 처리 및 브라우저 정책 관련 기술 노하우 집대성.
- **Verification**: `use-gemini-live.ts`, `interview-screen.tsx`, `package.json` 등의 실제 소스 코드와 1대1 대조 검증 완료.

