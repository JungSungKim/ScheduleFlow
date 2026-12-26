# ScheduleFlow — DEV_LOG

## 현재 세션 컨텍스트

| 항목 | 내용 |
|------|------|
| 최종 갱신 | 2026-07-20 |
| 브랜치 | master |
| 최신 커밋 | 58ddf51 |
| 미커밋 변경 | 없음 |

---

## 2026-12-27

### 완료 작업

**캘린더 피드 접근 규칙 강화 (배포 완료)**
- `firestore.rules` — `publicCalendars` 목록 조회 차단, 쓰기·삭제를 `ownerUid` 본인으로 제한
- `app.js` — `_pushCalendar()`가 `ownerUid` 저장 (`app.js v22→v23`, `CACHE_VER sf-v31→sf-v32`)
- `tests/firestore-rules.test.mjs` 신설 — 에뮬레이터로 접근 조건 17개 확인

**출장 정산용 입력칸 추가 (배포 완료)**
- `trips.js` — 경유지(`route`), 정산 구분(`settleType`), 보고서 문서번호(`docNo`) 입력·상세 표시, 경유지 형식 검사
- JSON 내보내기에 자동 포함되어 출장정산 프로그램이 읽음 (`trips.js v11→v12`, `CACHE_VER sf-v32→sf-v33`)

### 다음 할 일

- [ ] 연동 중인 기기에서 캘린더 연동 해제 후 재시작 (기존 토큰 교체), 캘린더 앱 재구독
- [ ] 기존 피드 전환 완료 후 `firestore.rules`의 `ownerUid` 없는 문서 예외 제거

---

## 2026-07-20

### 완료 작업

**출장 사업명 정렬 시 월별 그룹핑 추가**
- `trips.js` `_renderTripsByMonth(trips, {order, labelSuffix})` 헬퍼 신설
  - 대표 날짜: 완료면 `endDate`, 아니면 `startDate` (없으면 `createdAt` 폴백)
  - `order` 옵션으로 정렬 방향 (`asc`: 다가오는 순, `desc`: 최신 완료 순)
- `_renderByProject` 리팩토링 — 🏷️사업/📋일반 그룹 내부에서 `_renderTripsByMonth` 호출
- `_renderCompletedTripsByMonth`는 헬퍼 얇은 래퍼로 축소 (중복 제거)
- `renderTrips` 필터별 정렬 방향 명시 전달
  - `all` 필터: active는 오름차순, completed는 내림차순
  - `completed` 필터: 내림차순 + " 완료" 접미사
  - `planned`/`in-progress` 필터: 오름차순
- `trips.js v10→v11`, `sw.js CACHE_VER sf-v30→sf-v31`, Firebase Hosting 배포 완료

**임시 파일 정리**
- `public/index.html.tmp.17136.1783221211477` 삭제

### 의사결정

- 월별 그룹 대표 날짜는 상태별로 다르게: 완료된 출장은 `endDate`(언제 끝났나), 미완료는 `startDate`(언제 시작하나)
- 미완료 그룹은 오름차순 → 다가오는 것이 위로. 완료 그룹은 내림차순 → 최신 완료가 위로
- `_renderCompletedTripsByMonth` 남긴 이유: 호출부 명료성 (사업명 정렬 아닌 경우 완료만 월별 그룹핑) — 내부는 새 헬퍼 재사용

### 다음 할 일

- [ ] 일정 충돌 감지 및 알림 (Phase 4) — 출장 기간 겹침 / TODO 마감 충돌 감지
- [ ] 문서 템플릿 UX 개선 (Phase 3 잔여)

---

## 2026-07-07

### 완료 작업

**모달 외부 클릭·ESC 닫기 비활성화**
- `app.js` — `modal-overlay` 바깥 클릭 리스너 제거 (line 382-384)
- `app.js` — ESC 키에서 `closeModal()` 제거 (검색창 닫기는 유지)
- 모달은 ✕ 버튼 또는 취소 버튼으로만 닫힘
- `app.js` v21→v22, `CACHE_VER` sf-v29→sf-v30, Firebase Hosting 배포 완료

**CLAUDE.md 개선**
- 캐시 버스팅 3단계를 분리 — 기존 2번 항목이 `CACHE_VER 증가 + PRECACHE 동기화`를 묶어 누락 위험 있었음
- 모달 닫기 정책 gotcha 추가
- `public/` 임시 파일 gotcha 추가
- 현재 버전 확인 명령어 추가

**프로젝트 커맨드 저장소 추가**
- `.claude/commands/scheduleflow-start.md` / `scheduleflow-exit.md` 프로젝트에 체크인
- 기존 글로벌 커맨드(`~/.claude/commands/`)의 절대경로(`/c/dev/ScheduleFlow`)를 상대경로로 수정
- `.gitignore`에 `.claude/settings.local.json` 추가 (개인 설정 제외, 커맨드는 공유)
- 다른 컴퓨터에서 `git pull` 후 바로 `/scheduleflow-start`, `/scheduleflow-exit` 사용 가능

### 의사결정

- 모달 닫기: 확인 다이얼로그 없이 완전 비활성화 — 단순·명확, 취소 버튼으로 명시적 닫기
- 커맨드 공유: `.claude/commands/`를 저장소에 체크인, `settings.local.json`만 gitignore

### 다음 할 일

- [ ] 일정 충돌 감지 및 알림 (Phase 4) — 출장 기간 겹침 / TODO 마감 충돌 감지
- [ ] `public/index.html.tmp.*` 임시 파일 삭제
- [ ] 문서 템플릿 UX 개선 (Phase 3 잔여)

---

## 2026-07-05

### 완료 작업

**문서 탭 비활성화 + 출장 카드 문서 상태 표시**
- 사이드바 문서 탭 `display:none` (코드·페이지 섹션 유지)
- 대시보드 "미완료 문서" 카드 숨김
- 출장 카드에 📝신청서 / 📋보고서 **토글 체크** 버튼 추가 (✅/⬜, 클릭 시 작성 여부 토글)
  - 최초 설계: 클릭 시 문서 편집 이동 → 사용자 피드백으로 토글로 변경
  - `toggleTripDoc(tripId, type)` — preReport/postReport 필드를 `{checked,checkedAt}` ↔ null 토글
- 출장 상세 모달에 문서 작성 여부 섹션 추가
- 출장 목록 sort: "사업명 유무" 옵션 추가 → 🏷️사업 출장 / 📋일반 출장 그룹 분리

**webcal 캘린더 연동 (Cloudflare Worker)**
- `generateICS()` — 출장(기간 이벤트) + 마감일 있는 미완료 TODO → ICS 생성
- `scheduleCalSync()` — saveTodos/saveTrips 후 3초 debounce → Firestore `publicCalendars/{token}`
- 설정 패널에 캘린더 연동 섹션: Worker URL 입력 → 연동 시작 → webcal:// URL 복사
- `cloudflare-worker/worker.js` — Firestore에서 ICS 읽어 `text/calendar` 응답
- `firestore.rules` 신설 — `publicCalendars` 공개 읽기 허용
- `firebase.json` — firestore rules 참조 추가
- iPhone 캘린더 연동 확인 완료

**버그 수정**
- `auth.js` 수정 후 버전 번호(`?v=7→v8`) 누락 → 브라우저 캐시가 구버전 서빙 → 설정 패널 캘린더 섹션 미표시

### 의사결정

- 문서 탭은 숨기되 코드 유지 (재활성화 여지)
- 신청서/보고서 버튼: 문서 편집 이동이 아닌 단순 작성 여부 체크 — ScheduleFlow 외부 플랫폼에서 작성하는 경우를 반영
- webcal 구현 방식: Cloudflare Worker (무료, 신용카드 불필요) + Firestore 공개 컬렉션
- ICS 동기화 트리거: 출장/할 일 저장 시 3초 debounce (Firestore 쓰기와 동일 패턴)

### 다음 할 일

- [ ] 일정 충돌 감지 및 알림 (Phase 4) — 출장 기간 겹침 / TODO 마감 충돌 감지
- [ ] 문서 템플릿 UX 개선 — 저장 여부 표시 등 (Phase 3 잔여)

---

## 2026-06-30

### 완료 작업

**완료 항목 월별 그룹 접기 (TODO + 출장)**
- `todo.js`: `renderTodos()` 리팩토링 — `_sortTodoList`, `_renderTodoItem`, `_renderDoneByMonth` 분리
- 필터 'all'/'done': 미완료·진행중 항목 상단 표시 → "완료된 항목" 구분선 → 월별 `<details>` 그룹
- 필터 'todo'/'in-progress': 기존 방식 그대로 유지
- `trips.js`: `_renderTripCard`, `_renderCompletedTripsByMonth` 분리, `renderTrips()` 동일 패턴 적용
- `app.js`: `fmtYearMonth(ym)` 헬퍼 추가 (`'2026-06'` → `'2026년 06월'`)
- `index.css`: `.done-section-divider`, `.month-group`, `.month-group-header` 등 스타일 추가
- SW CACHE_VER `sf-v24` → `sf-v25`, 버전 번호 일괄 증가
- Firebase Hosting 배포 완료

### 의사결정

- 최근 2달(현재달 + 전달)은 기본 펼침, 그 이전은 접힘 — 가장 자주 보는 범위는 열어두되 오래된 것은 정리
- 완료 TODO 기준 날짜: `dueDate` 우선, 없으면 `createdAt`
- 완료 출장 기준 날짜: `endDate` 우선, 없으면 `startDate` → `createdAt`

### 다음 할 일

- [ ] 일정 충돌 감지 및 알림 (Phase 4) — 출장 기간 겹침 / TODO 마감 충돌 감지
- [ ] 문서 템플릿 UX 개선 — 저장 여부 표시 등 (Phase 3 잔여)
- [ ] `public/` 임시 파일 정리: `icon.svg.tmp.*`, `index.html.tmp.*`

---

## 2026-06-09

### 완료 작업

**리얼타임 크로스-디바이스 동기화**
- `app.js`: `startRealtimeSync(uid)` — Firestore `onSnapshot` 리스너 (todos/trips 각 1개)
- 필터: `fromCache=false && hasPendingWrites=false && 데이터 변경 시`만 반응 → 자기 기기 쓰기 무시, 무한루프 방지
- 다른 기기에서 변경 시 Cache + localStorage 즉시 갱신 후 현재 페이지 자동 재렌더링
- `_showSyncToast()` — "다른 기기에서 변경사항이 동기화됨" 토스트 2.5초 표시
- `manualRefresh()` — 헤더 ↺ 버튼으로 강제 pull, 완료 시 "새로고침 완료" 토스트
- `auth.js`: `enterApp` → `startRealtimeSync`, `signOut` → `stopRealtimeSync`
- SW CACHE_VER `sf-v23` → `sf-v24`, CSS/JS 버전 증가

**CLAUDE.md 오류 수정 (claude-md-improver)**
- `getData/setData` → `Store.getTodos/getTrips/saveTodos/saveTrips` 정정
- `showPage()` → `navigate()` 정정
- `document.body` → `document.documentElement` 정정
- 리얼타임 동기화 패턴 신규 추가

### 다음 할 일

- [ ] 일정 충돌 감지 및 알림 (Phase 4) — 출장 기간 겹침 / TODO 마감 충돌 감지
- [ ] 문서 템플릿 UX 개선 — 저장 여부 표시 등 (Phase 3 잔여)
- [ ] `public/` 임시 파일 정리: `icon.svg.tmp.*`, `index.html.tmp.*`

---

## 2026-06-03

### 완료 작업

**iOS PWA 로그인 최종 해결**
- `authDomain: "my-scheduleflow-dev.web.app"` 변경으로 cross-origin postMessage 문제 해결
- Google Cloud Console → APIs & Services → Credentials → Web client → 승인된 리디렉션 URI에 `https://my-scheduleflow-dev.web.app/__/auth/handler` 수동 등록
- OAuth 변경 적용 후 PWA 로그인 정상 확인

**모바일 UI 버그 수정**
- 헤더 `대시보드` 타이틀 2줄: `.page-title { font-size: 1rem; white-space: nowrap }` + `#btn-search span { display: none }` (Ctrl+K 텍스트 숨김)
- TODO 페이지 가로 폭 이탈(배율 변경): `.todo-meta { flex-wrap: wrap }` 추가로 날짜·태그·출장 배지 overflow 방지

**프로젝트 설정 개선**
- `.claude/settings.local.json` git 추적 시작 — 다른 PC pull 시 MCP 설정 연속성 유지
- CLAUDE.md 대폭 개선: sw.js/manifest/icon.svg 구조, PWA/iOS 로그인 전략, SW 캐시 버전 동기화 규칙, 이중 바인딩 주의사항, Firebase CLI 토큰 경로

### 의사결정

- **authDomain = web.app 유지**: `firebaseapp.com`으로 복귀하면 iOS PWA standalone에서 cross-origin popup postMessage 재차단. 비가역적 선택
- **OAuth redirect URI는 UI 전용 작업**: REST API로 수정 불가. Google Cloud Console에서 수동 유지 필요

### 다음 할 일

- [ ] Phase 4: AI 문서 초안 (Claude API) — P-003 결정 필요 (직접 호출 vs Firebase Functions)
- [ ] 모바일 TODO 페이지 추가 UX 검토 (drag handle 터치 지원 여부)
- [ ] Phase 3 잔여: 문서 템플릿 기본값 저장 후 UX 개선 (기존 저장 여부 표시)

---

## 2026-06-02

### 완료 작업

**프로젝트 폴더 구조 재정비**
- 소스 파일 전체 `public/` 디렉토리로 이동, `firebase.json` 수정
- 프로젝트 문서 체계 구축: `CLAUDE.md`, `ROADMAP.md`, `DECISIONS.md`, `DEV_LOG.md`, `작업실록.md`
- 전역 커맨드 등록: `scheduleflow-start`, `scheduleflow-exit`

**Direction B Phase 1 디자인 적용**
- CSS: warm cream → neutral gray 팔레트 전체 교체 (Direction B 스펙)
- 사이드바: 2-column (52px dark rail + 200px white panel) + Lucide 아이콘
- 버그 #1~#10 중 9개 수정 (todoAppearsOn, isoDate UTC, esc 중복, DnD, deleteTrip, window.open, isTrip, now 클로저)

**신규 기능**
- 전역 검색 (Ctrl+K): todos/trips/docs 통합 검색, 키보드 네비
- 데이터 JSON 내보내기/가져오기 (헤더 버튼)
- 반복 일정 캘린더 렌더링: 매일/매주/매월 패턴을 캘린더·대시보드에 표시

### 다음 할 일

- [x] Phase 3: TODO → 캘린더 드래그로 날짜 변경
- [x] Phase 3: 알림/리마인더 (브라우저 Notification API)
- [x] 문서 템플릿 커스터마이징 UI
- [ ] Phase 4: AI 문서 초안 (Claude API)

**Phase 3 완료 작업 (2026-06-02)**
- TODO → 캘린더 드래그: `todo.js` dragstart에 `text/plain:todo:{id}` 세팅; `calendar.js` `calDayDrop()` 함수 + `.drop-target` CSS
- 알림/리마인더: `app.js` Notification API + setInterval 1분 체크; 마감 30분 전/오늘 마감 알림; settings 패널 토글 스위치
- 문서 템플릿: `Store.getDocTemplate/saveDocTemplate` + 사전신청서·보고서 폼에 "기본값 저장" 버튼 + 저장된 기본값 자동 채움

---

## 2026-06-02 (추가)

### 완료 작업

**PWA 설치 지원 (Phase 3)**
- `public/manifest.json`: name/short_name/theme_color/#1C1C1E/display:standalone
- `public/icon.svg`: 512×512 SVG 캘린더 아이콘 (maskable + any purpose)
- `public/sw.js`: Cache-first 서비스 워커, Firebase 도메인 캐시 스킵, 오프라인 폴백
- `index.html`: manifest link, PWA 메타태그(apple-mobile-web-app-*), SW 등록 스크립트
- `app.js v16`: `beforeinstallprompt` 핸들러 + "앱 설치" 버튼(헤더, 평소 hidden)
