import type { FontOption, ForceCase } from "./types";

// 폰트 렌더링 세그먼트. TowelPreview 가 각 조각을 <span> 으로 그린다.
// (Node 의존성 없음 → 클라이언트/서버 공용)

export interface Seg {
  text: string;
  family: string; // CSS font-family
  sizeMul: number; // 세그먼트별 크기 배수
}

export interface Rendered {
  segs: Seg[];
  baseScale: number; // 컨테이너 폰트 크기에 곱할 값 (Lettering 축소)
}

export function familyFor(slug: string, pos?: "left" | "mid" | "right"): string {
  return pos ? `ouimer-${slug}-${pos}` : `ouimer-${slug}`;
}

function applyCase(ch: string, mode: ForceCase): string {
  if (mode === "upper") return ch.toUpperCase();
  if (mode === "lower") return ch.toLowerCase();
  return ch;
}

// Lettering: 5자까지 동일, 6자부터 폭/높이 축소 (비율)
function letteringScale(len: number): number {
  if (len <= 5) return 1;
  return Math.max(0.5, 5 / len);
}

export function buildRender(font: FontOption, raw: string): Rendered {
  const fam = familyFor(font.slug);
  const chars = [...raw].slice(0, font.max_length);
  const n = chars.length;

  switch (font.render_type) {
    // Doha: 좌/중/우 3폰트 조합 (원형 모노그램)
    case "monogram_triple": {
      const pos = ["left", "mid", "right"] as const;
      const segs: Seg[] = chars.slice(0, 3).map((c, i) => ({
        text: c.toUpperCase(),
        family: familyFor(font.slug, pos[i]),
        sizeMul: 1,
      }));
      return { segs, baseScale: font.display_scale };
    }

    // Roma: 1자[U] · 2자[U U] · 3자[l Ù l] (가운데 크게, 양옆은 살짝 작게)
    case "monogram_case": {
      let segs: Seg[];
      if (n <= 2) {
        segs = chars.map((c) => ({ text: c.toUpperCase(), family: fam, sizeMul: 1 }));
      } else {
        segs = [
          { text: chars[0].toLowerCase(), family: fam, sizeMul: 0.95 },
          { text: chars[1].toUpperCase(), family: fam, sizeMul: 1.3 },
          { text: chars[2].toLowerCase(), family: fam, sizeMul: 0.95 },
        ];
      }
      return { segs, baseScale: font.display_scale };
    }

    // Oslo: 대문자 + Middle dot · 1자[·A·] 2자[A·B] 3자[A·B·C]
    case "monogram_dot": {
      const up = chars.map((c) => c.toUpperCase());
      const dot: Seg = { text: "·", family: fam, sizeMul: 1 };
      let segs: Seg[] = [];
      if (n === 0) segs = [];
      else if (n === 1) segs = [dot, { text: up[0], family: fam, sizeMul: 1 }, dot];
      else {
        up.forEach((c, i) => {
          if (i > 0) segs.push({ ...dot });
          segs.push({ text: c, family: fam, sizeMul: 1 });
        });
      }
      return { segs, baseScale: font.display_scale };
    }

    // 일반 / Lettering
    default: {
      const text = chars.map((c) => applyCase(c, font.force_case)).join("");
      const baseScale = (font.size_scale ? letteringScale(n) : 1) * font.display_scale;
      return { segs: text ? [{ text, family: fam, sizeMul: 1 }] : [], baseScale };
    }
  }
}
