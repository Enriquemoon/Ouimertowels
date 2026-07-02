> **웹 최적화 버전**: 이미지 에셋을 webp로 변환하고 리사이즈했습니다(베이스 폭 1200 / 아이콘 폭 500 / q80~90).
> config.json의 이미지 경로는 `.webp` 확장자로 갱신됨. 폰트 파일(.ttf)은 220KB로 작아 그대로 유지.
> 원본 고해상도가 필요하면 `ouimer-customizer-bundle`(비최적화 버전)을 사용하세요.

# OUIMER Towel Customizer — AI Integration Guide

이 문서는 **위메르 타월 커스터마이징 기능**을 다른 웹사이트/프로젝트에 이식하기 위한 완전한 스펙입니다.
AI 에이전트가 이 폴더만 있으면 프레임워크(React/Vue/Svelte/순수 JS)에 무관하게 기능을 재구현할 수 있도록 작성되었습니다.

---

## 0. 기능 요약 (What it does)

사용자가 **① 타월 컬러 → ② 폰트 → ③ 폰트 컬러 → ④ 텍스트**를 고르면,
선택한 컬러의 **베이스 사진** 위에 입력 텍스트가 **선택 폰트/컬러/렌더 규칙**대로 실시간 합성되어 보입니다.

- 컬러 11종, 폰트 8종, 폰트 컬러 11종.
- 폰트마다 렌더 방식이 다름: 일반 레터링 4종 + 모노그램 3종 + 이니셜 1종.
- 폰트별 글자수 제한 / 대소문자 규칙 / 크기 배율이 데이터로 관리됨.
- 텍스트는 베이스 사진의 지정 영역(비율 좌표)에 중앙 정렬로 얹힘.

---

## 1. 번들 구성 (Bundle contents)

```
ouimer-customizer-bundle/
├── AI_INTEGRATION_GUIDE.md   ← 이 문서
├── data/
│   └── config.json           ← 모든 설정의 단일 진실 소스 (컬러/폰트/폰트컬러/베이스)
├── assets/
│   ├── colors/               ← 컬러 선택 아이콘 11 (정사각 1000×1000, 이름 포함 이미지)
│   ├── base/                 ← 메인 베이스 사진 11 (정사각, 컬러별 1장)
│   ├── font-icons/           ← 폰트 선택 아이콘 8 (정사각, 폰트 이름이 이미지에 포함됨)
│   ├── fonts/                ← 폰트 파일 10 (Doha는 좌/중/우 3파일이라 8폰트=10파일)
│   └── logo/                 ← 로고 1
└── reference-code/           ← 원본 TypeScript 로직 (그대로 이식 가능한 순수 함수)
    ├── types.ts              ← 데이터 타입 정의
    ├── render.ts             ← ★핵심: 폰트별 렌더 세그먼트 생성
    ├── rules.ts              ← 입력 문자 허용 규칙 (클라이언트)
    ├── validators.ts         ← 서버 검증 (규칙 + 폰트 글리프)
    ├── fonts.ts              ← 폰트 파일 글리프 읽기 (opentype.js)
    └── fontHint.ts           ← 입력창 placeholder 한글 안내문 생성
```

> **단일 진실 소스는 `data/config.json`** 입니다. 아래 표들은 사람이 읽기 위한 것이고,
> 실제 구현은 config.json을 그대로 로드해서 쓰는 것을 권장합니다.

---

## 2. 데이터 모델

### 2-1. 컬러 (colors) — 11종
각 컬러는 `slug`, 아이콘(`icon_path`), 그리고 대응하는 **베이스 사진**(`base_image_id`)을 가집니다.

| slug | name | 베이스 사진 파일 | 아이콘 파일 |
|---|---|---|---|
| black | Black | Face_Black.jpg | Naver_Black.png |
| baby-pink | Baby Pink | Face_Peach.jpg | Naver_Bpink.png |
| white | White | Face_White.jpg | Naver_White.png |
| green | Green | Face_Green.jpg | Naver_Green.png |
| lavender | Lavender | Face_Lavender.jpg | Naver_Lavender.png |
| mint | Mint | Face_Mint.jpg | Naver_Mint.png |
| navy | Navy | Face_Navy.jpg | Naver_Navy.png |
| orange | Orange | Face_Orange.jpg | Naver_Orange.png |
| pink | Pink | Face_Hot-Pink.jpg | Naver_Pink.png |
| red | Red | Face_Red.jpg | Naver_Red.png |
| sky-blue | Sky Blue | Face_Sky-Blue.jpg | Naver_Sky-Blue.png |

### 2-2. 폰트 컬러 (fontColors) — 11종
텍스트 색상. `hex` 값만 사용. (Black, Baby Pink, White, Green, Orchid, Sage, Navy, Yellow, Magenta, Red, Sky Blue) — 정확한 hex는 config.json 참조.

### 2-3. 폰트 (fonts) — 8종 ★가장 중요
각 폰트의 렌더 동작을 결정하는 필드:

| 필드 | 의미 |
|---|---|
| `render_type` | `normal` \| `monogram_triple` \| `monogram_case` \| `monogram_dot` |
| `min_length` / `max_length` | 입력 글자수 최소/최대 |
| `force_case` | `none` \| `upper` \| `lower` — 표시 시 강제 변환 |
| `size_scale` | 1이면 Lettering(6자부터 축소), 0이면 고정 |
| `display_scale` | 폰트별 표시 크기 배율 (기본 1.0) |
| `font_family` | CSS font-family 이름 (`ouimer-<slug>`) |
| `font_file_path` | 메인 폰트 파일 (모노그램 triple은 `font_file_mid`와 동일) |
| `font_file_left/mid/right` | Doha 전용 3파일 |

현재 값 (config.json 기준):

| slug | name | render_type | min–max | force_case | size_scale | display_scale | 폰트파일 |
|---|---|---|---|---|---|---|---|
| doha | Doha | monogram_triple | 3–3 | upper | 0 | **1.75** | Circle Monogram Left/Mid/Right |
| roma | Roma | monogram_case | 1–3 | none | 0 | 1.0 | NotoSerif-Bold_M2.ttf |
| oslo | Oslo | monogram_dot | 1–3 | upper | 0 | 1.0 | Staatliches_M3.ttf |
| london | London | normal | 1–1 | upper | 0 | **1.7** | academy_I1_F.ttf |
| paris | Paris | normal | 1–8 | none | 1 | **0.9** | Leckerli_One_L1_F.ttf |
| seoul | Seoul | normal | 1–8 | none | 1 | 1.0 | Cooper Black_L2_F.ttf |
| miami | Miami | normal | 1–8 | upper | 1 | 1.0 | Big John_L3_F.ttf |
| berlin | Berlin | normal | 1–8 | none | 1 | 1.0 | Berlin Sans_L4_F.ttf |

### 2-4. 베이스 사진 텍스트 영역 (baseImages)
각 베이스 사진에는 텍스트가 놓일 박스가 **0~1 비율 좌표**로 저장됩니다. 현재 11장 모두 동일:

```
text_x = 0.30   (좌측 시작, 이미지 너비 대비)
text_y = 0.575  (상단 시작, 이미지 높이 대비)
text_w = 0.40   (박스 너비)
text_h = 0.145  (박스 높이 → 폰트 크기 기준)
text_rotation = 0
```
텍스트는 이 박스 안에서 **가로/세로 중앙 정렬**됩니다. (사진마다 개별 조정 가능하도록 설계)

---

## 3. ★폰트 렌더링 규칙 (가장 핵심)

입력 문자열을 폰트별로 **세그먼트 배열**로 변환합니다. 각 세그먼트는 `{ text, fontFamily, sizeMul }`.
전체 컨테이너 폰트 크기에 `sizeMul`을 곱해 글자별 크기를 조절합니다.
정확한 구현은 `reference-code/render.ts`의 `buildRender()` 참조. 요약:

### normal (Paris / Seoul / Miami / Berlin / London)
- `force_case`대로 대소문자 변환 후 한 세그먼트로 렌더.
- Miami는 `force_case: upper` → 소문자 입력해도 대문자로 표시.
- London은 `normal` + max 1자 + `force_case: upper`.

### monogram_triple (Doha) — 원형 모노그램
- 정확히 3자. 각 글자를 **좌/중/우 전용 폰트**로 렌더(대문자).
  - `char[0]` → `ouimer-doha-left`, `char[1]` → `ouimer-doha-mid`, `char[2]` → `ouimer-doha-right`
- 세 글자를 **간격 없이 인접** 배치하면 원형 모노그램이 완성됨.

### monogram_case (Roma) — 글자수별 대소문자/크기
- 1자: `[대문자]`
- 2자: `[대문자, 대문자]` (동일 크기)
- 3자: `[소문자(0.95), 대문자(1.3), 소문자(0.95)]` — 가운데를 크게, 밑선(baseline) 정렬
  - `sizeMul`: 좌우 0.95, 가운데 1.3

### monogram_dot (Oslo) — 대문자 + Middle dot
- 전부 대문자. 가운데점(`·`)을 삽입:
  - 1자: `· A ·` (양쪽 dot)
  - 2자: `A · B`
  - 3자: `A · B · C`

---

## 4. ★텍스트 크기 계산

컨테이너(미리보기 영역)는 정사각형이며 **CSS Container Query** 단위를 사용합니다.
텍스트 박스 컨테이너의 `font-size`:

```
fontSize = min( text_h * 105 cqh , 11 cqw ) * baseScale
```
- `cqw` = 컨테이너 너비의 1%, `cqh` = 컨테이너 높이의 1%.
- `baseScale = (size_scale ? letteringScale(n) : 1) * display_scale`
- `letteringScale(n) = n <= 5 ? 1 : max(0.5, 5 / n)`  (6자부터 폭/높이 축소)
- 각 세그먼트는 추가로 `font-size: {sizeMul}em`.

> Container Query를 못 쓰는 환경이면, 컨테이너 실제 px 너비/높이를 JS로 읽어
> `Math.min(text_h*1.05*H, 0.11*W) * baseScale` 로 동일 계산하면 됩니다.

미리보기 텍스트 박스 배치(예):
```css
position: absolute;
left: text_x*100%;  top: text_y*100%;
width: text_w*100%; height: text_h*100%;
transform: rotate(text_rotation deg);
display: flex; align-items: center; justify-content: center; /* Roma는 align-items: baseline */
white-space: nowrap;
```

---

## 5. 입력 검증 규칙 (클라이언트 + 서버 이중)

`reference-code/rules.ts` (순수 함수, 클라이언트) + `validators.ts` (서버).

1. **허용 문자**: 영문자만. 공백/숫자/특수문자/한글 불가.
   - 대문자 허용 = `allow_uppercase`, 소문자 허용 = `allow_lowercase` (현재 모든 폰트 둘 다 1 → 영문자 입력 허용, 표시 단계에서 `force_case`로 변환).
2. **길이 제한**: `max_length` 초과 입력 차단.
3. **폰트 글리프 검사(서버)**: `render_type === 'normal'` 폰트에 한해, 실제 폰트 파일에 없는 글자는 제거.
   대소문자 변형 가능성 때문에 대/소문자 어느 쪽이든 글리프가 있으면 허용. (`fonts.ts`가 opentype.js로 cmap을 읽음)
   - 모노그램(triple/case/dot)은 표시 시 글자가 변형되므로 글리프 검사 생략.
4. 입력창 placeholder는 폰트별 한글 안내문(`fontHint.ts`), 예: `오슬로: 영문 대문자 최대 3자 · 미들닷 모노그램`.

---

## 6. @font-face 설정

폰트 파일마다 `@font-face`를 주입. Doha는 좌/중/우 3개를 추가로 등록:

```css
@font-face { font-family: 'ouimer-doha';       src: url('/assets/fonts/Circle Monogram Mid Regular.ttf'); }
@font-face { font-family: 'ouimer-doha-left';  src: url('/assets/fonts/Circle Monogram Left Regular_F.ttf'); }
@font-face { font-family: 'ouimer-doha-mid';   src: url('/assets/fonts/Circle Monogram Mid Regular.ttf'); }
@font-face { font-family: 'ouimer-doha-right'; src: url('/assets/fonts/Circle Monogram Right Regular_F.ttf'); }
@font-face { font-family: 'ouimer-roma';   src: url('/assets/fonts/NotoSerif-Bold_M2.ttf'); }
@font-face { font-family: 'ouimer-oslo';   src: url('/assets/fonts/Staatliches_M3.ttf'); }
@font-face { font-family: 'ouimer-london'; src: url('/assets/fonts/academy_I1_F.ttf'); }
@font-face { font-family: 'ouimer-paris';  src: url('/assets/fonts/Leckerli_One_L1_F.ttf'); }
@font-face { font-family: 'ouimer-seoul';  src: url('/assets/fonts/Cooper Black_L2_F.ttf'); }
@font-face { font-family: 'ouimer-miami';  src: url('/assets/fonts/Big John_L3_F.ttf'); }
@font-face { font-family: 'ouimer-berlin'; src: url('/assets/fonts/Berlin Sans_L4_F.ttf'); }
```
(config.json의 `font_family` / `font_file_*`로 자동 생성 권장)

---

## 7. UI/UX 참고

- **컬러/폰트/폰트컬러 버튼**: hover 시 커지는 "풍선(balloon)" 효과 (scale 1.1~1.4, spring).
- **컬러 아이콘/폰트 아이콘**: 이미지에 이름 텍스트가 이미 포함되어 있으므로 별도 라벨 없이 이미지로만 채움.
- **레이아웃**: 좌측(미리보기 + 그 아래 알약형 텍스트 입력창), 우측(COLORS / FONT / Font Color). 제목은 Impact 폰트.
- 베이스 사진 전환 애니메이션은 현재 없음(원 프로젝트에서 제거됨).

---

## 8. AI 에이전트 이식 절차 (권장 순서)

1. `assets/` 를 대상 프로젝트의 정적 경로(예: `/public/assets/` 또는 CDN)로 복사하고, 웹 경로를 config의 `*_path`와 맞춘다. (기본은 `/assets/...`)
2. `data/config.json` 을 로드해 컬러/폰트/폰트컬러/베이스 데이터를 확보. (DB 없이 정적 JSON으로도 충분)
3. 모든 폰트에 대해 `@font-face` 주입 (6절).
4. `reference-code/render.ts` 의 `buildRender()` 와 `rules.ts` 를 그대로 포팅(순수 TS/JS, 의존성 없음).
5. 미리보기 컴포넌트 구현: 선택 컬러의 base 이미지 표시 + 텍스트 박스(4절 좌표/크기) + `buildRender()` 세그먼트를 span으로 렌더.
6. 입력창: `max_length` 제한 + `rules.ts`로 즉시 정제 + (서버가 있으면) `validators.ts`로 2차 검증.
7. (선택) 폰트 글리프 검사가 필요하면 서버에서 `fonts.ts`(opentype.js) 사용. 정적 사이트면 생략 가능.

### 최소 렌더 의사코드
```js
const cfg = await fetch('/assets-config/config.json').then(r=>r.json());
const color = cfg.colors.find(c=>c.slug===selectedColor);
const base  = cfg.baseImages.find(b=>b.id===color.base_image_id);
const font  = cfg.fonts.find(f=>f.slug===selectedFont);
const { segs, baseScale } = buildRender(font, text);   // render.ts
// 컨테이너 fontSize = min(base.text_h*1.05*H, 0.11*W) * baseScale
// 각 seg: <span style="font-family:seg.family; font-size:seg.sizeMul em">seg.text</span>
```

---

## 9. 원본 기술 스택 (참고)

원 프로젝트는 Next.js 15 + React 19 + better-sqlite3 + framer-motion + opentype.js.
하지만 **핵심 로직은 프레임워크 무관**하며 `reference-code/`의 순수 함수로 이식 가능합니다.
관리자 CRUD/업로드/DB는 옵션이며, 정적 통합 시 `config.json` 하나로 대체됩니다.

---

## 10. 라이선스/폰트 주의

`assets/fonts/` 의 폰트 파일은 각 폰트의 라이선스를 따릅니다(예: Noto Serif, Cooper Black, Big John, Leckerli One, Staatliches, Berlin Sans, Academy, Circle Monogram).
상용 웹 배포 전 각 폰트의 웹폰트/임베딩 라이선스를 반드시 확인하세요.
