# [PRD] AI Interview Program: Gemini Live 기반 실시간 면접 시스템

## 1 프로젝트 개요

- **목적**: Gemini Live를 활용하여 지연 시간을 최소화하고, 실제 면접관과 대화하는 듯한 경험을 제공하는 웹 기반 AI 면접 서비스 구축.
- **핵심 가치**: 사용자 친화적 입력 UX(갤럭시 키패드), 실시간 시각적 피드백(웨이브), 데이터 안정성(로컬 저장 및 Webhook).

---

## 2 사용자 여정 (User Flow)

1. **진입**: 메인 페이지 접속.
2. **정보 입력**: 갤럭시 스타일 키패드로 연락처 등록 → 완료 팝업.
3. **장치 점검**: 음성 인식 테스트 진행 (마이크 권한 획득).
4. **준비 가이드**: 4가지 체크리스트 확인.
5. **본 면접**: AI 질문 시 청취 → 사용자 버튼 클릭 후 답변(웨이브/텍스트 피드백) → 반복.
6. **종료**: 데이터 전송(Webhook) → 종료 팝업.

---

## 3 기능 및 UX/UI 상세 명세

### **3.1 정보 입력 단계 (Entry Screen)**

- **기능**: 갤럭시 폰의 전화번호 키패드 UI 구현.
- **UX/UI 상세**:
  - **컴포넌트**: 3x4 그리드 형태의 숫자 버튼.
  - **인터랙션**: 버튼 클릭 시 '틱' 사운드 피드백 및 입력창에 숫자 자동 하이픈(`-`) 처리.
  - **팝업**: 등록 완료 시 "정보가 정상적으로 등록되었습니다." 메시지와 함께 '확인' 버튼 노출. (Next.js `framer-motion`을 이용한 슬라이드 인 효과 권장)

### **3.2 음성 테스트 및 준비 단계 (Prep Screen)**

- **기능**: 사용자의 마이크 감도 체크 및 환경 확인.
- **준비 가이드 내용**:
  1. 환경이 조용한가? 2. 마이크 상태 점검 3. 인터넷 연결 확인 4. 마음가짐.
- **UX/UI 상세**: 체크박스 형태의 리스트업. 모든 항목 체크 시에만 '면접 시작' 버튼 활성화.

### **3.3 AI 면접 단계 (Main Interview)**

- **기능**: Gemini Live API를 통한 실시간 인터랙션 및 대화 로그 시각화.
- **UI 레이아웃 (채팅형 피드)**:
  - **면접관 (Left)**: 왼쪽 정렬. "면접관" 타이틀, 오디오 재생 바, 질문 텍스트 수록.
  - **면접자 (Right)**: 오른쪽 정렬. "면접자" 타이틀, 오디오 재생 바, 답변 텍스트 수록.
  - **구분선**: 각 대화 쌍 사이에 은은한 `zinc-200` 선을 배치하여 가독성 확보.
- **하단 고정 컨트롤 영역 (Control Bar)**:
  - 화면 하단에 고정된 넓은 영역 (`bg-white/80` + `backdrop-blur`).
  - **녹음 버튼**: 중앙 배치. 상태에 따라 디자인 변경 (답변 시작/완료).
  - **녹음 진행 상태**: 버튼 주변 혹은 상단에 실시간 Waveform 및 STT 텍스트 노출.
- **동작 로직**:
  - **상태 1 (AI Speaking)**: 녹음 버튼 비활성화. 면접관 영역에 실시간 텍스트 스트리밍.
  - **상태 2 (User Listening)**: AI 질문 종료 시 버튼 활성화 ('답변 시작'으로 텍스트 변경).
  - **상태 3 (User Speaking)**: 버튼 클릭 시 녹음 시작 ('답변 완료'로 텍스트 변경). 실시간 Waveform 작동.

### **3.4 종료 및 데이터 처리 (Final Step)**

- **기능**: 로컬 저장소 활용 및 외부 연동.
- **데이터 흐름**:
  1. 면접 중 발생하는 모든 대화 텍스트는 브라우저의 `localStorage`에 세션별로 저장.
  2. 종료 직전, 저장된 데이터를 JSON으로 파싱하여 **Make.com Webhook URL**로 POST 요청 발송.
  3. 발송 성공 확인 후 "면접이 종료되었습니다. 수고하셨습니다." 팝업 노출.

---

## 4 기술 스택 및 시스템 아키텍처

| 구분                 | 기술 스택                        | 비고                                        |
| -------------------- | -------------------------------- | ------------------------------------------- |
| **Framework**        | **Next.js 15+ (App Router)**     | SSR/CSR 하이브리드 활용 및 빠른 라우팅      |
| **Styling**          | **Tailwind CSS + shadcn/ui**     | 갤럭시 키패드 및 팝업 UI 구현               |
| **AI Engine**        | **Gemini 3.1 Flash-Live**        | Audio-to-Audio 멀티모달 처리 및 실시간 STT  |
| **State Management** | **React Context / LocalStorage** | 면접 진행 상태 및 로그 데이터 저장          |
| **Data Pipeline**    | **Webhook (Make.com)**           | 외부 DB(Airtable) 혹은 이메일 전송용 브릿지 |

> **전문 용어 설명**:
>
> - **Webhook**: 서버에서 어떤 이벤트가 발생했을 때 설정된 URL로 데이터를 실시간으로 보내주는 방식.
> - **Local Storage**: 브라우저에 데이터를 반영구적으로 저장하는 공간. 페이지를 새로고침해도 데이터가 유지됨.
> - **Gemini Live**: 구글의 최신 모델로, 텍스트 변환 과정 없이 음성을 직접 이해하고 생성하여 지연 시간이 극도로 낮음.

---

## 5 주니어 개발자를 위한 구현 가이드 (Tip)

1. **Audio Visualizer**: `window.AudioContext`를 사용하여 마이크 입력 값의 주파수 데이터를 가져와 HTML5 Canvas나 SVG로 웨이브를 그리세요.
2. **Button State**: `isAiSpeaking` 이라는 상태값(boolean)을 만들어 버튼의 `disabled` 속성과 연동하면 관리가 쉽습니다.
3. **Webhook Security**: 보안을 위해 Webhook URL은 `.env.local` 파일에 환경 변수로 관리하고, 클라이언트 사이드에서 직접 호출하기보다 `Next.js API Route`를 거쳐 서버 사이드에서 호출하는 것을 권장합니다.

---

### **참조 문헌 및 유효 URL (2026 업데이트)**

1. [2026-03-31] [Google AI: Gemini Live API 핵심 가이드](https://ai.google.dev/gemini-api/docs/live-api)
2. [2026-04-01] [Next.js: App Router 및 최적화 문서](https://nextjs.org/docs)
3. [2026-02-15] [Tailwind CSS: 고성능 UI 컴포넌트 라이브러리](https://tailwindcss.com/)
4. [2026-03-20] [Make.com: Webhook 설정 및 데이터 처리 방법](https://www.make.com/en/help/tools/webhooks)
5. [2026-01-10] [MDN: Web Audio API - Visualizer 구현 가이드](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Visualizations_with_Web_Audio_API)
6. [2025-12-05] [Samsung Design: One UI 키패드 디자인 가이드](https://www.google.com/search?q=https://developer.samsung.com/one-ui/design-guidelines)
7. [2026-03-12] [Vercel: AI SDK와 Gemini 연동 모범 사례](https://sdk.vercel.ai/docs)
8. [2026-04-05] [OWASP: 클라이언트 사이드 데이터 보안(Local Storage)](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html)
9. [2026-01-25] [Framer Motion: React 애니메이션 활용 가이드](https://www.framer.com/motion/)
10. [2026-03-28] [Airtable: Webhook 데이터 자동 저장 자동화](https://www.google.com/search?q=https://www.airtable.com/platform/automation)

---

## 6 디자인 시스템 가이드: Minimal Gray (Phase 2 확정)

본 프로젝트는 전문성과 현대적 감각을 동시에 전달하기 위해 **'Minimal Gray'** 팔레트를 기반으로 한 **Glassmorphism** 디자인 시스템을 채택합니다.

### **6.1 Color Palette (색상 체계)**

| 용도                | Light Mode (HEX/Tailwind)  | Dark Mode (HEX/Tailwind)   | 비고                                    |
| ------------------- | -------------------------- | -------------------------- | --------------------------------------- |
| **Background**      | `#fafafa` (`zinc-50`)      | `#09090b` (`zinc-950`)     | 전체 화면의 기초 배경색                 |
| **Surface (Glass)** | `white/10` + `blur-md`     | `white/5` + `blur-lg`      | 파동, 카드, 팝업 등 레이어 요소         |
| **Primary Text**    | `#18181b` (`zinc-900`)     | `#f4f4f5` (`zinc-100`)     | 헤드라인 및 주요 정보                   |
| **Secondary Text**  | `#71717a` (`zinc-500`)     | `#a1a1aa` (`zinc-400`)     | 설명 문구 및 부연 정보                  |
| **Accent (Italic)** | `#18181b` (Opacity 30-40%) | `#f4f4f5` (Opacity 30-40%) | 시각적 리듬을 위한 강조색 (무채색 유지) |
| **Border / Line**   | `zinc-300/40`              | `zinc-700/40`              | 구분선 및 요소의 테두리                 |
| **Button (Main)**   | `zinc-900` / `white` text  | `zinc-100` / `black` text  | 강력한 대비를 통한 CTA 강조             |

### **6.2 Typography (타이포그래피)**

- **Headings (Hero)**: `font-black`, `tracking-tighter`, `leading-none`. (예: `text-6xl` to `text-[100px]`)
- **Body Text**: `font-bold` 또는 `font-semibold`, `tracking-tight`. (예: `text-xl`)
- **Interactive Tags**: `font-black`, `uppercase`, `tracking-[0.2em]`, `text-xs`.
- **System Font**: `Sans-serif` (Pretendard 또는 시스템 기본 폰트) 기반의 고밀도 레이아웃.

### **6.3 Interaction & Animation (인터랙션 원칙)**

1. **Parallax (원근감)**:

- 레이어의 깊이에 따라 이동 계수를 차등 적용 (`index * 150px`).
- 마우스 움직임에 즉각적이지 않고 부드럽게 따라오는 **Spring Physics** (`damping: 25`, `stiffness: 80`) 적용.

1. **Space Response (공간 반응)**:

- 마우스 위치에 따라 배경의 **Mesh Gradient** 광원이 이동하여 공간의 입체감 부여.
- 모든 인터랙티브 요소는 호버 시 `scale: 1.1` 내외의 확대 피드백 제공.

1. Glassmorphism (유리 질감):

- 모든 부유 요소는 `backdrop-blur`와 은은한 `border`를 가져야 함.
- 그림자는 깊이감 있는 `shadow-2xl`을 사용하여 배경과 분리.

### **6.4 Component Pattern (컴포넌트 패턴 표준)**

- **Input Field Standard**
  - **Structure**: `[Icon] + [Value/Placeholder]` 구조의 가로형 레이아웃.
  - **Surface**: `bg-zinc-100/50` (Light) / `bg-zinc-800/50` (Dark) 기반의 반투명 유리 질감.
  - **Border**: `border border-zinc-200/50` (Light) / `border-zinc-700/50` (Dark).
  - **Typography**: 입력값은 `font-bold` 또는 `font-black`을 사용하고, 자간(tracking)을 넓게 설정하여 하이테크한 인상 부여.
- **Buttons**: 강력한 대비(`zinc-900` vs `zinc-100`)와 가이드된 그림자(`shadow-[0_20px_50px_rgba(0,0,0,0.1)]`)를 필수 적용.
- **Data Visualizer**: 'Minimal Gray' 톤에 맞춰 무채색 파동(`zinc-400/30`)을 표준으로 사용.

---

## 7 데이터 스키마 및 워크플로우 (Make & Airtable)

### **7.1 Airtable 테이블 설계**

| 테이블명     | 주요 필드 (Field)                                | 속성 (Type)                 | 용도                             |
| ------------ | ------------------------------------------------ | --------------------------- | -------------------------------- |
| **Users**    | User ID, Name, Email, Role, Seniority            | ID, Text, Email, Select     | 지원자 기본 정보 관리            |
| **Results**  | Result ID, User ID (Link), Transcript, Score     | ID, Link, Long Text, Number | 면접 스크립트 및 AI 평가 저장    |
| **Feedback** | Feedback ID, Result ID (Link), Accuracy, Comment | ID, Link, Rating, Long Text | 시스템 개선을 위한 사용자 피드백 |

### **7.2 보안 및 연동 요구사항**

- **Webhook Security**: 모든 Webhook 요청은 `X-Make-Signature` 헤더를 통한 **HMAC 서명 검증** 필수.
- **Data Flow**: Frontend (Next.js) → Make Webhook → Gemini API (분석) → Airtable (저장).

---

## 8. AI 페르소나 및 실시간 로직

### **8.1 Gemini Persona 설정 (System Prompt)**

- **동적 페르소나**: 지원자의 직무와 경력에 따라 "15년 차 IT 기술이사", "인사팀장" 등으로 페르소나를 동적으로 주입.
- **Affective Dialog**: 모델의 톤을 상황(격려, 압박, 차분)에 맞춰 조절하여 실제 면접 환경 모사.

### **8.2 Gemini Live 핵심 인터랙션**

- **Barge-in (끼어들기)**: 면접관이 말하는 도중 지원자가 발화를 시작하면 즉시 청취 모드로 전환.
- **Low Latency**: 16-bit PCM 오디오 스트리밍을 통해 1초 미만의 응답 지연 시간 달성.

---

## 9. 기능 구현 단계별 로드맵 (Task List)

### **1단계: 환경 설정 및 레이아웃 구축**

- Next.js 프로젝트 설정 및 핵심 라이브러리 설치 (`framer-motion`, `lucide-react` 등)
- 히어로 섹션 5가지 테마 프로토타입 구축 (Phase 1)
- 'Minimal Gray' 디자인 시스템 가이드 확정 (Phase 2)

### **2단계: 정보 입력 및 온보딩 (Entry Screen)**

- 갤럭시 스타일 숫자 키패드 UI 컴포넌트 개발
- 입력값 하이픈(`-`) 자동 처리 및 로컬 상태 관리
- 정보 등록 완료 팝업 및 '진입' 애니메이션 구현

### **3단계: 장치 점검 및 준비 (Prep Screen)**

- `MediaDevices.getUserMedia()`를 활용한 마이크 권한 획득 로직
- 마이크 감도 감지 게이지(Visualizer) 구현
- 4가지 체크리스트 UI 및 전체 동의 시 '시작' 버튼 활성화

### **4단계: AI 면접 코어 엔진 (Gemini Live)**

- Gemini Live API 연결 모듈 개발
- AI 답변 오디오 재생 및 실시간 텍스트 트랜스크립션 수신

### **5단계: 실시간 면접 UX (Interview Scene)**

- **Gemini Live API 연동 및 초기화**
  - `gemini-3.1-flash-live-preview` 모델 사용
- **턴제 대화 인터랙션 구현**
  - **AI Speaking**: AI 질문 시 사용자 입력 차단 및 시각적 애니메이션 노출.
  - **Real-time STT Feedback**: 모델로부터 수신한 `transcription` 데이터를 실시간으로 화면에 텍스트로 표시.
- **시각적 및 데이터 로직**
  - **Audio Visualizer**: `Canvas API`를 이용해 마이크 입력 주파수를 실시간 Waveform으로 출력.
  - **Session Logger**: 모든 대화 쌍(Q&A)을 실시간으로 `localStorage`에 백업.

### **6단계: 데이터 저장 및 자동화 (Pipeline)**

- 전체 대화 세션 `localStorage` 백업 로직
- 면접 종료 시 JSON 데이터 파싱 및 Make Webhook 전송
- Airtable DB 연동 확인 및 자동 메일 발송 테스트

### **7단계: 폴리싱 및 QA (Final)**

- 전체 디자인 시스템(Minimal Gray) 일관성 점검
- 다양한 브라우저 호환성 테스트 (Safari iOS 접두사 처리 등)
- STT 인식률 및 AI 페르소나 일관성 최종 검증

## 10. package 변경

1. framer-motion → [motion](https://www.npmjs.com/package/motion)으로 변경
1. clsx & tailwind-merge → [tailwind-variants](https://www.npmjs.com/package/tailwind-variants)로 변경

## 11. DB를 Drizzle 관리로 관리

1. 개발환경: [drizzle-kit](https://www.npmjs.com/package/drizzle-kit)
1. 배포환경: [drizzle-orm](https://www.npmjs.com/package/drizzle-orm)
