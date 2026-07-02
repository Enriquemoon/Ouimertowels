import type { FontOption } from "./types";
import { getSupportedChars } from "./fonts";
import { isCharAllowedByRules } from "./rules";

export interface SanitizeResult {
  value: string; // 규칙에 맞게 정제된 최종 값
  removed: boolean; // 무언가 제거/차단되었는지
}

export { isCharAllowedByRules };

/**
 * 서버 전용: 폰트 규칙 + 폰트 파일 글리프까지 반영한 정제.
 * - 대소문자/숫자/공백 허용 규칙에 어긋나는 문자 제거
 * - 폰트 파일이 있으면 지원하지 않는 글리프 제거
 * - 최대 길이 초과분 절단
 */
export function sanitizeText(input: string, font: FontOption): SanitizeResult {
  // 모노그램은 표시 시 대소문자/글리프가 변형되므로 파일 글리프 검사는 일반 폰트에만 적용
  const supported =
    font.render_type === "normal" ? getSupportedChars(font.font_file_path) : null;
  let removed = false;
  const out: string[] = [];

  for (const ch of input) {
    if (!isCharAllowedByRules(ch, font)) {
      removed = true;
      continue;
    }
    // 대소문자 변형(force_case)될 수 있으므로 대/소문자 어느 쪽이든 있으면 허용
    if (
      supported &&
      ch !== " " &&
      !supported.has(ch) &&
      !supported.has(ch.toUpperCase()) &&
      !supported.has(ch.toLowerCase())
    ) {
      removed = true; // 폰트 파일에 없는 글자
      continue;
    }
    out.push(ch);
  }

  let value = out.join("");
  if (value.length > font.max_length) {
    value = value.slice(0, font.max_length);
    removed = true;
  }

  return { value, removed };
}
