// 공용 타입 정의

export interface TowelColor {
  id: number;
  name: string; // 표시 이름 (예: "Baby Pink")
  slug: string; // 식별용 (예: "baby-pink")
  swatch_hex: string; // 아이콘 미제공 시 대체 색상
  icon_path: string | null; // 컬러 선택 아이콘 이미지 경로
  base_image_id: number | null; // 이 컬러 선택 시 로딩될 메인 베이스 사진
  sort_order: number;
  is_active: number; // 0 | 1
}

export interface BaseImage {
  id: number;
  name: string;
  image_path: string | null; // 메인 베이스 사진 경로
  // 텍스트가 올라갈 영역 (사진 기준 0~1 비율 좌표)
  text_x: number;
  text_y: number;
  text_w: number;
  text_h: number;
  text_rotation: number; // deg
  sort_order: number;
}

// 폰트 렌더링 방식 (폰트정리 PDF 기준)
//  normal          : 일반 폰트. size_scale=1 이면 6자부터 축소(Lettering).
//  monogram_triple : 좌/중/우 3개 폰트 조합 (Doha, 3자 고정)
//  monogram_case   : 글자수에 따라 대소문자/크기 변화 (Roma)  1자[U] 2자[UU] 3자[l·U·l]
//  monogram_dot    : 대문자 + Middle dot (Oslo)  1자[·A·] 2자[A·B] 3자[A·B·C]
export type RenderType = "normal" | "monogram_triple" | "monogram_case" | "monogram_dot";
export type ForceCase = "none" | "upper" | "lower";

export interface FontOption {
  id: number;
  name: string; // 표시 이름 (예: "Oslo")
  slug: string;
  font_family: string; // CSS font-family 이름 (ouimer-<slug>)
  font_file_path: string | null; // 메인 폰트 파일 경로 (woff2/ttf/otf)
  font_file_left: string | null; // monogram_triple 좌측 폰트
  font_file_mid: string | null; // monogram_triple 중앙 폰트
  font_file_right: string | null; // monogram_triple 우측 폰트
  icon_path: string | null; // 폰트 선택 아이콘
  min_length: number; // 최소 글자 수
  max_length: number; // 최대 글자 수
  render_type: RenderType;
  force_case: ForceCase; // 표시 시 강제 대/소문자 변환
  size_scale: number; // 0 | 1 (Lettering: 6자부터 축소)
  display_scale: number; // 폰트별 표시 크기 배율 (기본 1.0)
  allow_uppercase: number; // 0 | 1 (입력 허용)
  allow_lowercase: number; // 0 | 1 (입력 허용)
  allow_numbers: number; // 0 | 1
  allow_space: number; // 0 | 1
  sort_order: number;
  is_active: number;
}

export interface FontColor {
  id: number;
  name: string;
  hex: string;
  sort_order: number;
  is_active: number;
}

// 고객용 페이지가 한 번에 받아가는 공개 설정
export interface PublicConfig {
  colors: TowelColor[];
  baseImages: BaseImage[];
  fonts: FontOption[];
  fontColors: FontColor[];
}
