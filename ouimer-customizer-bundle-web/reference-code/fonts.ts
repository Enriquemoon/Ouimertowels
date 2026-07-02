import path from "node:path";
import fs from "node:fs";
import opentype from "opentype.js";

// 폰트 파일에 실제로 존재하는 글리프(문자) 집합을 읽어 캐싱한다.
// 스펙: "전달된 폰트파일 속 존재하지 않는 입력값도 표시되지 않도록 할 것."

const glyphCache = new Map<string, Set<string> | null>();

function absPath(fontFilePath: string): string {
  // DB에는 "/uploads/fonts/xxx.ttf" 또는 "/fonts/xxx.ttf" 같은 public 상대 경로가 저장됨
  const rel = fontFilePath.replace(/^\//, "");
  return path.join(process.cwd(), "public", rel);
}

/**
 * 폰트 파일이 지원하는 문자 집합을 반환. 파일이 없거나 파싱 실패 시 null.
 * null 인 경우 호출부에서 글리프 검사를 건너뛰고 규칙(길이/대소문자)만 적용한다.
 */
export function getSupportedChars(fontFilePath: string | null): Set<string> | null {
  if (!fontFilePath) return null;
  if (glyphCache.has(fontFilePath)) return glyphCache.get(fontFilePath)!;

  const full = absPath(fontFilePath);
  let result: Set<string> | null = null;
  try {
    if (fs.existsSync(full)) {
      const buf = fs.readFileSync(full);
      const font = opentype.parse(
        buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)
      );
      const chars = new Set<string>();
      // cmap 을 통해 매핑된 유니코드 코드포인트 수집
      for (let cp = 0x20; cp <= 0x24f; cp++) {
        const g = font.charToGlyph(String.fromCodePoint(cp));
        if (g && g.index !== 0) chars.add(String.fromCodePoint(cp));
      }
      result = chars;
    }
  } catch {
    result = null;
  }

  glyphCache.set(fontFilePath, result);
  return result;
}

export function clearGlyphCache() {
  glyphCache.clear();
}
