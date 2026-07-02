import type { FontOption } from "./types";

// 클라이언트/서버 공용, Node 의존성 없는 순수 규칙.
// (폰트 파일 글리프 검사는 서버 전용 validators.ts 에서 추가로 수행)

export function isCharAllowedByRules(ch: string, font: FontOption): boolean {
  if (ch === " ") return font.allow_space === 1;
  if (/[A-Z]/.test(ch)) return font.allow_uppercase === 1;
  if (/[a-z]/.test(ch)) return font.allow_lowercase === 1;
  if (/[0-9]/.test(ch)) return font.allow_numbers === 1;
  // 그 외(특수문자/한글 등)는 영문 커스터마이징 스펙상 기본 불허
  return false;
}

/** 규칙만 적용한 정제 (길이 제한 포함). 클라이언트 즉시 검증용. */
export function sanitizeByRules(input: string, font: FontOption): string {
  let out = "";
  for (const ch of input) {
    if (isCharAllowedByRules(ch, font)) out += ch;
    if (out.length >= font.max_length) break;
  }
  return out;
}
