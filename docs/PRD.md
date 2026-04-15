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

## 4. 데이터 스키마 상세 설계 (Drizzle ORM)

### **4.1 테이블 구조 및 관계**

데이터의 무결성과 확장성을 위해 지원자 정보와 면접 결과를 분리하여 설계합니다.

```typescript
// 1. users (지원자 정보 테이블)
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),                 // 지원자 이름
  phoneNumber: text("phone_number").notNull(),  // 연락처 (중복 등록 허용 - 매번 신규 userId 발급)
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// 2. interview_results (면접 결과 테이블)
export const interviewResults = sqliteTable("interview_results", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").references(() => users.id), // users 테이블과 외래키 연결

  // 장치 점검 결과: { mic: boolean, speaker: boolean, camera: boolean, env: boolean } JSON
  deviceCheck: text("device_check").notNull(),

  // 대화 로그: Array<{role: 'ai'|'user', text: string, timestamp: string}> 형태의 JSON 문자열
  transcript: text("transcript").notNull(),

  startTime: integer("start_time", { mode: "timestamp" }), // 면접 시작 시각
  endTime: integer("end_time", { mode: "timestamp" }),     // 면접 종료 시각

  evaluation: text("evaluation"), // AI가 분석한 상세 피드백 내용 (7단계용)
  score: integer("score"),        // AI가 부여한 종합 점수 (0-100) (7단계용)

  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});
```

### **4.2 ERD (Entity Relationship Diagram)**

```mermaid
erDiagram
    USERS ||--o{ INTERVIEW_RESULTS : "conducts"
    USERS {
        integer id PK "Auto Increment"
        string name "Candidate Name"
        string phone_number "Contact Info"
        timestamp created_at "Registration Time"
    }
    INTERVIEW_RESULTS {
        integer id PK "Auto Increment"
        integer user_id FK "References users.id"
        json device_check "mic, speaker, camera, env"
        json transcript "Array of {role, text, timestamp}"
        timestamp start_time "Interview Start"
        timestamp end_time "Interview End"
        string evaluation "AI Feedback"
        integer score "0-100"
        timestamp created_at "Session Created At"
    }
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

## 6. 디자인 시스템 및 레이아웃 가이드 (Minimal Gray v1.5)

프로젝트의 모든 UI는 `tailwind-variants`를 활용한 구조적 컴포넌트(`Vibe`*)와 오픈형 레이아웃 규칙을 준수합니다.

### 6.1 컬러 시스템 (Minimal Gray)

차분한 전문성을 위해 저채도 그레이톤을 사용합니다.

- **Background**: `zinc-50` (#FAFAFA)
- **Surface**: `white` (#FFFFFF)
- **Primary**: `zinc-700` (#3F3F46) - 핵심 액션/배지
- **Muted**: `zinc-100` (#F4F4F5)
- **Border**: `zinc-200` (#E4E4E7)
- **Metadata**: `zinc-400` (#A1A1AA) - 푸터, 배지, 보조 정보

### 6.2 타이포그래피 스펙

- **Primary Font**: 영문 `Inter` / 한글 `Pretendard`
- **Scale**:
  - **Display**: 6xl, Black, tracking-tighter
  - **Heading**: 4xl, Black, tracking-tighter
  - **Body**: lg, Bold, text-zinc-500
  - **Metadata**: 10px, Black, text-zinc-400, tracking-widest

### 6.3 오픈형 레이아웃 구조 (Open Layout Standard)

히어로 섹션을 제외한 모든 서비스 화면은 카드 테두리를 제거한 개방형 레이아웃을 사용하며, 화면 간의 시각적 연속성을 위해 컨텐츠 폭을 통일합니다.

- **Header**: `bg-white/80`, `backdrop-blur-md`, `border-b`. 모든 헤더는 '단계 배지'와 '페이지 제목'을 `items-center gap-3`으로 가로 배치하여 시각적 수평선과 일관성을 유지합니다.
- **Main (Sizing)**:
  - **Standard (Wide)**: `max-w-3xl` 또는 `max-w-[1400px]`.
  - **Compact (Mobile-First)**: `max-w-[420px]`. 지원자 등록(`EntryScreen`)과 장치 점검(`PrepScreen`) 등 핵심 입력 단계에서는 **420px** 폭을 표준으로 사용하여 모바일 전환 시에도 일관된 UI 비율을 유지합니다.
- **Footer**: `text-[10px]`, `tracking-[0.4em]`, 하단 메타데이터 표기.

### 6.4 공통 UI 컴포넌트 (`src/components/ui/`)

모든 UI는 `tailwind-variants`의 `tv` 설정을 따르며, 일관된 곡률(Radius)과 인터랙션을 제공합니다.

- **VibeButton**: 프로젝트 핵심 액션. 변형(Primary, Secondary, Outline, Ghost, Danger) 및 크기(sm, md, lg, icon) 지원. `motion`을 활용한 탭 피드백 포함.
- **VibeInput / VibeTextarea**: 폼 입력 요소. 아이콘 삽입, 에러 상태 처리, 일관된 Shadow-inner 스타일 적용. 사용자 입력이 제한된 필드는 `cursor-default focus:ring-0` 스타일을 적용하여 가독성을 높입니다.
- **VibeCard**: 정보 구획용 컨테이너. 변형(Default, Elevated, Active)을 통해 시각적 위계(Hierarchy) 조절.
- **VibeBadge**: 상태 및 메타데이터 표시. 변형(Default, Live, Warning, Error, Outline) 및 실시간 펄스 도트(`dot`) 옵션 지원. `outline` 변형은 흰색 배경 가독성을 위해 `zinc-500` 컬러를 유지합니다.
- **VibeDialog**: 표준 모달 다이얼로그. `AnimatePresence` 기반의 진입/퇴장 애니메이션과 Glassmorphism 배경 제공.
  - **Sizing**: 목적에 따라 `Compact(max-w-sm)`와 `Standard(max-w-2xl)`로 구분합니다. 단순 확인용은 `Compact`를 권장합니다.
  - **Action Rule**: 우측 상단 닫기(X) 버튼은 '단순 닫기' 기능만 수행하며, 다음 단계 이동 등의 '핵심 액션'은 반드시 푸터 버튼을 통해 수행합니다.
- **VibeKeypad**: 갤럭시 One UI 스타일의 숫자 입력기. `VibeButton`과 조합되어 모바일 기기 사용성 극대화.
- **VibeVisualizer**: 볼륨값(`volume`)에 실시간 반응하는 시각화 컴포넌트. `visualizerStyles`를 통해 세로/가로 레이아웃을 모두 지원합니다.
  - **VibeEqualizer**: 중앙에서 상하 대칭으로 확장되는 수직 막대기 형태. 표준 장치 점검 및 인터뷰 화면에 사용됩니다.
  - **VibeHorizontalEqualizer**: 중앙에서 좌우로 확장되는 수평 막대기 형태. 공간이 협소하거나 가로형 디자인이 필요한 레이아웃에 최적화되어 있습니다.
  - **VibeVoicePulse**: 원형 파동(Ripple)이 퍼져나가는 보이스 반응형 UI.
    - **Standard**: 128px(`w-32`) 규격. 넓은 공간이나 강조가 필요한 화면용.
    - **Compact**: 80px(`w-20`) 규격. `InterviewScreen`의 카드 내부 등 협소한 공간용.
- **VibeChatTimeline**: 실시간 대화 내역을 표시하는 범용 타임라인 컴포넌트.
  - **특징**: `transcript`, `activeAiText`, `activeUserText`를 입력받아 실시간 대화 스트리밍을 시각화합니다.
  - **스크롤 제어**: 부모 컨테이너가 `flex-1 min-h-0 overflow-hidden` 구조를 갖춰야 하며, 컴포넌트 내부에 `flex-1 min-h-0 overflow-y-auto`를 포함하여 내부 스크롤을 구현합니다.
- **VibeLayout**: 프로젝트 전체의 시각적 일관성을 위한 표준 레이아웃 시스템.

### 6.5 Spacing & Rhythm (여백 정책)

화면 밀도와 컨텐츠 양에 따라 유연한 여백 시스템을 적용하여 스크롤 발생을 최소화하고 일관된 리듬을 유지합니다.

- **Section Gap**:
  - **Standard**: 48px(`space-y-12`)
  - **Compact (Dense)**: 32px(`space-y-8`). `EntryScreen` 및 `PrepScreen`과 같이 한 화면에 모든 정보를 담아야 하는 경우 이 규격을 적용합니다.
- **Component Inner Gap**:
  - **Default**: 24px(`space-y-6`) 또는 16px(`space-y-4`)
  - **Tight**: 12px(`gap-3`) 또는 8px(`gap-2`). 버튼과 보조 텍스트 사이 등 밀접한 관계의 요소에 사용합니다.
- **Main Padding**:
  - **Standard**: `py-12`(48px)
  - **Compact/Center**: `py-8`(32px). 중앙 집중형 레이아웃(`VibeMain` + `justify-center`)에서 시각적 균형과 스크롤 방지를 위해 사용합니다.

### 6.6 단계별 레이아웃 패턴 (Screen Specific Patterns)

  화면 간의 인지적 일관성을 위해 유사한 기능적 요소는 동일한 배치 패턴을 공유합니다.

- **PrepScreen (장치 점검) 패턴**:
  - **대칭적 구조**: 왼쪽(`DeviceCheck`)과 오른쪽(`PrepGuide`)은 동일한 상단 헤더 패턴과 컨텐츠 높이를 공유합니다.
  - **상단 배지 통일**: 오른쪽 가이드의 "완료 상태" 배지와 대응되도록, 왼쪽 장치 점검 영역 상단에도 "마이크 상태"를 표시하는 배지를 배치하여 시각적 균형을 맞춥니다.
  - **수직 정렬**: [상단 상태 배지] -> [중앙 컨텐츠(비주얼라이저/리스트)] 순서의 수직 레이아웃을 유지합니다.
- **InterviewScreen (실시간 면접) 패턴**:
  - **2열 컴팩트 카드**: 420px 폭 내에서 AI 면접관과 지원자 카드를 `grid-cols-2` 가로 배치로 유지하여 시각적 대조를 극대화합니다.
    - **카드 외형**: `bg-white` 배경에 `border-zinc-200` 및 미세한 그림자(`shadow-sm`)를 적용하여 견고한 스타일을 확보합니다.
    - **상태 변화**: 발화 중인 카드는 `border-zinc-900 shadow-md`를, 대기 중인 카드는 `opacity-60`을 적용하여 현재 활성 상태를 즉각적으로 인지시킵니다.
  - **보이스 포커스**: 각 카드 내부에는 `Compact` 사이즈의 `VibeVoicePulse`를 배치합니다.
  - **아이콘 기반 타임라인**: 좁은 폭을 고려하여 사용자 이름 대신 `Bot`/`User` 아이콘과 말풍선 위주의 콤팩트 디자인을 적용합니다.
  - **채팅형 정렬**: AI 응답은 왼쪽, 지원자 발화는 오른쪽으로 배치합니다. 타임라인 카드는 `bg-white` 배경에 `border-zinc-200`을 적용하여 배경(`zinc-50`)과의 대비를 명확히 합니다.
  - **스크롤 격리**: `VibeMain`의 전체 스크롤을 방지하고, 타임라인 영역 내부에서만 스크롤이 발생하도록 제한하여 PC 화면에서의 사용성을 최적화합니다.

### **6.7 레이아웃 및 스타일링 노하우**

- **Flexbox 레이아웃 격리 (Isolation)**:
  - 컨텐츠가 넘칠 때 부모 레이아웃이 밀려나는 문제는 자식 요소에 `min-h-0`이 누락되었기 때문입니다. "스크롤이 필요한 모든 영역은 부모로부터 높이 제약을 받아야 한다"는 원칙을 UI 구성 시 최우선으로 검토하십시오.
- **컴포넌트 캡슐화 경계 확인**:
  - `VibeCard` 등 패딩이 포함된 컴포넌트는 레이아웃 제어를 방해할 수 있습니다. UI 뼈대를 잡을 때는 컴포넌트 기본 패딩을 무조건 신뢰하지 말고, 필요시 `!p-0`을 적용하거나 직접 정의한 `div` 구조를 사용하여 제어권을 확보하십시오.
- **반복 실수 방지 루틴**:
  - UI 수정 직후 브라우저의 '개발자 도구(Inspect)'를 사용하여 의도치 않은 패딩/마진이 레이아웃을 밀어내고 있는지 시각적으로 확인하십시오.
  - 수정 사항은 즉시 `docs/CHANGELOG.md` 및 `PRD.md`에 기록하여 히스토리를 유지하십시오.

---

## 7. 기능 구현 로드맵 및 단계별 상세 가이드

본 로드맵은 프로젝트를 처음부터 다시 구축할 때 발생할 수 있는 시행착오를 줄이기 위한 **'Anti-Mistake'** 가이드를 포함합니다.

### **[완료] 1단계: 환경 구축 및 레이아웃 시스템 수립**

- **내용**: Next.js 16 + React 19 기반 환경 설정 및 **'오픈형 레이아웃'** 기반 헤더/푸터 공통 구조 구축.
- **실수 방지 노하우**:
  - 초기 디자인 시 카드형(모바일 프레임)에 갇히면 PC 화면에서 확장성이 떨어짐. 처음부터 **오픈형 레이아웃**으로 설계하여 일관성 확보.
  - `tailwind-variants`를 사용하여 복잡한 조건부 스타일을 타입 안정성 있게 관리.

### **[완료] 2단계: 오디오 코어 엔진 구현 (AudioWorklet)**

- **내용**: 메인 스레드와 분리된 `AudioWorklet` 환경 구축 및 Float32 ↔ Int16(PCM16) 변환 로직 완성.
- **실수 방지 노하우**:
  - **샘플링 레이트**: Gemini API는 반드시 **16000Hz**를 요구함. 브라우저 기본값(44.1k/48k)을 사용하면 음성이 왜곡되므로 `sampleRate: 16000` 명시 필수.
  - **스레드 분리**: 볼륨 계산이나 데이터 변환을 메인 스레드에서 수행하면 UI 애니메이션 시 오디오가 끊김. 반드시 `public/audio-processor.js`를 활용할 것.

### **[완료] 3단계: Gemini Live API 연동 및 실시간 통신**

- **내용**: `@google/genai` SDK를 활용한 WebSocket 연결 및 실시간 오디오 스트리밍 구현.
- **실수 방지 노하우**:
  - **Autoplay 정책**: 유저 클릭 없이 `AudioContext`를 시작하면 소리가 나지 않음. '면접 시작' 버튼 클릭 핸들러 내부에서 `context.resume()`을 실행해야 함.
  - **API Key**: `NEXT_PUBLIC_` 접두사를 붙여 브라우저에서 접근 가능하게 하되, 실제 운영 환경에서는 보안을 위해 프록시 서버 검토 필요.

### **[완료] 4단계: 인터랙티브 UX 및 갤럭시 스타일 컴포넌트**

- **내용**: 갤럭시 One UI 스타일의 숫자 키패드 및 실시간 보이스 Waveform(MicPulse) 구현.
- **실수 방지 노하우**:
  - **키패드 피드백**: 숫자 입력 시 단순히 텍스트만 변하는 게 아니라, 클릭 시 시각적 반응(Scale, Color)을 주어 기기 사용감을 극대화.
  - **Barge-in**: 사용자가 말하기 시작할 때 AI의 출력을 즉시 중단(`interrupt`)하는 로직이 없으면 대화가 겹쳐 불쾌한 경험을 줌.

### **[완료] 5단계: 디자인 시스템 최적화 및 한글화**

- **내용**: 'Minimal Gray' 테마 적용 및 모든 안내 문구의 한국어 로컬라이징.
- **실수 방지 노하우**:
  - **저채도 유지**: 버튼을 완전 검은색으로 쓰면 눈이 쉽게 피로해짐. `zinc-100/200` 기반의 그레이톤으로 피로도를 낮추고 고급스러운 느낌 강조.
  - **디자인 이질감 제거**: 단계별로 넘어갈 때 헤더의 위치나 버튼의 톤이 바뀌지 않도록 **PRD 섹션 6**의 가이드를 엄격히 준수.

### **[진행 중] 6단계: 데이터 고도화 및 Drizzle 전환 (상세 계획)**

**목표**: 지원자 식별부터 면접 종료 후 데이터 영구 보관까지의 전체 데이터 생명주기(Data Lifecycle) 구축.

- **스키마 고도화 (Refining Schema)**:
  - `users`: 키패드로 입력받은 이름(`name`)과 전화번호(`phoneNumber`)를 기반으로 지원자 고유 식별.
  - `interview_results`:
    - `userId`: 지원자 테이블(`users`)과의 외래키 연결.
    - `deviceCheck`: 마이크 확인 결과 및 4가지 환경 체크사항(`mic`, `speaker`, `camera`, `env`)을 JSON 객체로 저장.
    - `startTime` / `endTime`: 면접의 실제 시작 및 종료 시점을 기록하여 소요 시간 측정 및 세션 관리.
    - `transcript`: 실시간 대화 로그. `Array<{ role: 'ai'|'user', text: string, timestamp: string }>` 구조의 JSON 문자열로 저장. (누가, 언제, 무엇을 말했는지 한 쌍으로 구성)
- **화면별 데이터 연동 흐름 (Data Integration Flow)**:
  - **[EntryScreen] 등록 및 키 획득**:
    - `등록하기` 클릭 시 `POST /api/users` 호출.
    - 이름과 전화번호를 기반으로 신규 등록으로 처리하고 고유 키값(`userId`)을 반환받아 세션 키로 활용.
  - **[PrepScreen] 환경 설정 저장**:
    - 장치 점검 및 4가지 체크사항 완료 시 `POST /api/interviews/init` 호출.
    - `userId`와 연결된 새로운 면접 세션 레코드를 생성하고 점검 결과를 저장한 뒤 세션 키값(`interviewId`)을 확보.
  - **[InterviewScreen] 진행 및 로그 업데이트**:
    - **시작/종료 시점**: 면접 시작(`connect`) 시 `startTime`, 종료(`disconnect`) 시 `endTime`을 각각 해당 `interviewId` 레코드에 업데이트.
    - **실시간 대화 기록**: `useGeminiLive`의 대화 상태(`transcript`)를 JSON 데이터로 변환하여 실시간 또는 면접 종료 시점에 해당 `interviewId`의 `transcript` 필드에 업데이트.
- **데이터 처리 원칙**:
  - `userId`와 `interviewId`를 최상위 상태로 관리하여 화면 간 이동 시에도 데이터 일관성을 유지.
  - 모든 대화 로그는 시간순(`timestamp`)으로 정렬되어 차후 AI 종합 평가(7단계)의 분석 기초 데이터로 활용됨.
- **구현 계획 (Implementation Strategy)**:
  - **세션 및 대화 복구**: `localStorage`를 활용하여 `currentStep`, `userId`, `interviewId`, `transcript`를 실시간 동기화. 새로고침 시에도 이전 단계를 즉시 복구하여 면접 연속성 보장.
  - **실시간 로컬 백업**: 대화 발생 시마다 `localStorage`에 임시 로그를 백업하여 브라우저 종료나 예기치 못한 에러로부터 대화 내역 보호.
  - **최종 일괄 저장**: 면접 종료(`handleFinish`) 액션 시 `startTime`, `endTime`, 최종 `transcript`를 한꺼번에 DB에 저장하여 시스템 부하를 최소화하고 데이터 정합성 확보.
  - **예외 처리 및 정리**: 저장 실패 시 사용자에게 알림 및 재시도 버튼 제공. 저장 성공 시 `localStorage`의 모든 임시 세션 데이터를 즉시 삭제하여 보안 및 데이터 결합도 해소.
- **모듈화된 아키텍처 설계 (Modular Architecture Design)**:
  - **관심사 분리**: 차후 독립적인 백엔드 서버로의 분리가 용이하도록 비즈니스 로직을 프론트엔드 UI와 물리적으로 격리하여 설계.
  - **서비스 레이어(`src/services/`)**: 모든 DB CRUD 및 핵심 비즈니스 로직은 별도의 서비스 폴더 내에 순수 함수 형태로 작성하여 프레임워크 이식성 극대화.
  - **API 핸들러(`src/app/api/`)**: 서비스 레이어를 호출하여 HTTP 요청/응답을 처리하는 최소한의 인터페이스 역할만 수행.
- **API 목록 및 상세 기능 설계 (API Specification)**:
  - **지원자 등록 및 식별 (`POST /api/users`)**: 키패드로 입력받은 정보를 기반으로 유저를 조회하거나 신규 등록하고 고유 `userId`를 반환.
  - **면접 세션 초기화 (`POST /api/interviews/init`)**: 새로운 면접 세션(Row)을 생성하고, 장치 점검 4항목 및 환경 데이터를 저장한 뒤 `interviewId`를 반환.
  - **로그 및 상태 업데이트 (`PATCH /api/interviews/[id]`)**: 면접 시작/종료 시각을 기록하고, 실시간 대화 로그(`transcript`)를 '누가, 언제, 무엇을' 구조의 JSON 데이터로 업데이트.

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

