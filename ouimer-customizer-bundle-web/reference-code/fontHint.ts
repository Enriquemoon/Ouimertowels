import type { FontOption } from "./types";

// 폰트 슬러그 → 한글 이름
const KOR: Record<string, string> = {
  doha: "도하",
  roma: "로마",
  oslo: "오슬로",
  london: "런던",
  paris: "파리",
  seoul: "서울",
  miami: "마이애미",
  berlin: "베를린",
};

// 텍스트 입력창 안내(placeholder)용 한글 제한 문구
export function fontHint(font: FontOption | null): string {
  if (!font) return "폰트를 먼저 선택하세요";

  const name = KOR[font.slug] ?? font.name;
  const len =
    font.min_length === font.max_length
      ? `${font.max_length}자`
      : `최대 ${font.max_length}자`;

  const caseText =
    font.force_case === "upper"
      ? "대문자"
      : font.allow_uppercase && font.allow_lowercase
        ? "대소문자"
        : "대문자";

  let extra = "";
  if (font.render_type === "monogram_triple") extra = " · 모노그램";
  else if (font.render_type === "monogram_case") extra = " · 모노그램";
  else if (font.render_type === "monogram_dot") extra = " · 미들닷 모노그램";
  else if (font.slug === "miami") extra = " · 대문자로 표시";

  return `${name}: 영문 ${caseText} ${len}${extra}`;
}
