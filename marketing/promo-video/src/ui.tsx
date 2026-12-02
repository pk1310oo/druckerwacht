/**
 * Bausteine des Druckerwacht-Werbevideos: Hintergrund, Überschrift, App-Fenster mit
 * Kamerafahrt, Mauszeiger mit Klick, Abzeichen und TikTok-Untertitel.
 */
import { loadFont } from "@remotion/fonts";
import { createTikTokStyleCaptions, type Caption } from "@remotion/captions";
import { useMemo } from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

loadFont({ family: "Inter", url: staticFile("fonts/inter-latin-wght-normal.woff2"), weight: "100 900" });
loadFont({ family: "Inter", url: staticFile("fonts/inter-latin-ext-wght-normal.woff2"), weight: "100 900" });

export const C = {
  bg: "#0d0d0d",
  accent: "#d97757",
  accentLight: "#ffd2bf",
  text: "#f5f4ef",
  dim: "#a3a3a3",
  font: "Inter, sans-serif",
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

/** Dunkler Hintergrund mit ruhig wanderndem Orange-Glühen */
export const Backdrop: React.FC<{ hue?: string }> = ({ hue = C.accent }) => {
  const f = useCurrentFrame();
  const x = 50 + Math.sin(f / 70) * 18;
  const y = 30 + Math.cos(f / 90) * 10;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <AbsoluteFill style={{ background: `radial-gradient(900px 900px at ${x}% ${y}%, ${hue}55, transparent 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(800px 700px at ${100 - x}% 95%, ${hue}30, transparent 70%)` }} />
      <AbsoluteFill
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          maskImage: "radial-gradient(ellipse at 50% 40%, black 30%, transparent 75%)",
        }}
      />
    </AbsoluteFill>
  );
};

/** Überschrift: Wörter springen nacheinander herein; `accent` färbt einzelne Wörter */
export const Headline: React.FC<{ text: string; accent?: string[]; delay?: number; size?: number; top?: number }> = ({ text, accent = [], delay = 0, size = 92, top = 210 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ");
  return (
    <div style={{ position: "absolute", top, left: 80, right: 80, textAlign: "center", fontFamily: C.font, fontWeight: 800, fontSize: size, lineHeight: 1.08, letterSpacing: "-0.03em", color: C.text }}>
      {words.map((w, i) => {
        const s = spring({ frame: f - delay - i * 3, fps, config: { damping: 200, mass: 0.6 }, durationInFrames: 14 });
        return (
          <span key={i} style={{ display: "inline-block", marginRight: "0.25em", opacity: s, translate: s > 0.995 ? undefined : `0px ${Math.round((1 - s) * 40)}px`, color: accent.includes(w.replace(/[.,:!?]/g, "")) ? C.accent : undefined }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

export type View = { cx: number; cy: number; w: number };

/**
 * App-Fenster mit Kamerafahrt durch ein Bildschirmfoto.
 * `keys`: Ansichten (Mittelpunkt und sichtbare Breite in Bildpixeln) mit Zeitpunkten in Frames.
 */
export const AppShot: React.FC<{
  src: string;
  keys: { at: number; view: View }[];
  top?: number;
  height?: number;
  enter?: number;
  children?: React.ReactNode;
}> = ({ src, keys, top = 560, height = 800, enter = 0, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const W = 920;
  const at = keys.map((k) => k.at);
  const pick = (k: keyof View) => (keys.length > 1 ? interpolate(f, at, keys.map((x) => x.view[k]), { ...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1) }) : keys[0].view[k]);
  const cx = pick("cx"), cy = pick("cy"), vw = pick("w");
  const s = W / vw;
  const rise = spring({ frame: f - enter, fps, config: { damping: 18, mass: 0.8 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        top,
        width: W,
        height,
        borderRadius: 34,
        overflow: "hidden",
        border: "1.5px solid rgba(255,255,255,0.12)",
        boxShadow: `0 40px 120px rgba(0,0,0,0.6), 0 0 80px ${C.accent}22`,
        backgroundColor: "#111",
        opacity: rise,
        translate: `0px ${(1 - rise) * 120}px`,
        scale: String(0.94 + 0.06 * rise),
      }}
    >
      <Img src={staticFile(src)} style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${W / 2 - cx * s}px, ${height / 2 - cy * s}px) scale(${s})` }} />
      {children}
    </div>
  );
};

/** Mauszeiger, der zu Punkten gleitet; bei `click` erscheint eine Welle */
export const Cursor: React.FC<{ path: { at: number; x: number; y: number }[]; clicks?: number[] }> = ({ path, clicks = [] }) => {
  const f = useCurrentFrame();
  const at = path.map((p) => p.at);
  const x = path.length > 1 ? interpolate(f, at, path.map((p) => p.x), { ...clamp, easing: Easing.bezier(0.45, 0, 0.2, 1) }) : path[0].x;
  const y = path.length > 1 ? interpolate(f, at, path.map((p) => p.y), { ...clamp, easing: Easing.bezier(0.45, 0, 0.2, 1) }) : path[0].y;
  const press = clicks.some((c) => f >= c && f < c + 5);
  return (
    <>
      {clicks.map((c) => {
        const t = f - c;
        if (t < 0 || t > 18) return null;
        return (
          <div
            key={c}
            style={{ position: "absolute", left: x - 50, top: y - 50, width: 100, height: 100, borderRadius: "50%", border: `5px solid ${C.accentLight}`, opacity: interpolate(t, [0, 18], [0.9, 0]), scale: String(interpolate(t, [0, 18], [0.2, 1.4])) }}
          />
        );
      })}
      <svg width={54} height={54} viewBox="0 0 24 24" style={{ position: "absolute", left: x - 6, top: y - 4, scale: press ? "0.85" : "1", filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.6))" }}>
        <path d="M4 2 L4 19 L8.5 14.8 L11.6 21.5 L14.4 20.2 L11.3 13.6 L17.5 13.6 Z" fill="#fff" stroke="#111" strokeWidth={1.3} strokeLinejoin="round" />
      </svg>
    </>
  );
};

/** Abzeichen, das hereinspringt */
export const Pill: React.FC<{ children: React.ReactNode; delay: number; strong?: boolean; size?: number }> = ({ children, delay, strong, size = 42 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - delay, fps, config: { damping: 16, mass: 0.5 } });
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        padding: "16px 30px",
        borderRadius: 999,
        fontFamily: C.font,
        fontWeight: 700,
        fontSize: size,
        color: strong ? "#fff" : C.text,
        background: strong ? `linear-gradient(180deg, ${C.accent}, #b85e40)` : "rgba(255,255,255,0.08)",
        border: strong ? "none" : "1.5px solid rgba(255,255,255,0.14)",
        boxShadow: strong ? `0 10px 40px ${C.accent}66` : "none",
        opacity: Math.min(1, s),
        scale: Math.abs(1 - s) < 0.004 ? undefined : String(0.6 + 0.4 * s),
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {children}
    </span>
  );
};

export const PillRow: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => (
  <div style={{ position: "absolute", top, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 18 }}>{children}</div>
);

/** TikTok-Untertitel: wenige Wörter je Seite, aktuelles Wort hervorgehoben */
export const Captions: React.FC<{ captions: Caption[]; offset: number; top?: number }> = ({ captions, offset, top = 1400 }) => {
  const { fps } = useVideoConfig();
  const { pages } = useMemo(() => createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: 900 }), [captions]);
  return (
    <>
      {pages.map((page, i) => {
        const next = pages[i + 1];
        const from = Math.round((page.startMs / 1000) * fps) + offset;
        const to = next ? Math.round((next.startMs / 1000) * fps) + offset : from + Math.round(1.6 * fps);
        if (to <= from) return null;
        return (
          <Sequence key={i} from={from} durationInFrames={to - from} layout="none">
            <CaptionPage page={page} top={top} />
          </Sequence>
        );
      })}
    </>
  );
};

const CaptionPage: React.FC<{ page: ReturnType<typeof createTikTokStyleCaptions>["pages"][number]; top: number }> = ({ page, top }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nowMs = page.startMs + (f / fps) * 1000;
  const pop = spring({ frame: f, fps, config: { damping: 200 }, durationInFrames: 5 });
  return (
    <div style={{ position: "absolute", top, left: 90, right: 150, textAlign: "center", fontFamily: C.font, fontWeight: 900, fontSize: 70, lineHeight: 1.15, letterSpacing: "-0.01em", fontVariantNumeric: "tabular-nums", opacity: pop, scale: pop > 0.995 ? undefined : String(0.94 + 0.06 * pop) }}>
      {page.tokens.map((t, i) => {
        const active = nowMs >= t.fromMs && nowMs < t.toMs;
        return (
          <span
            key={i}
            style={{
              color: active ? C.accentLight : "#fff",
              WebkitTextStroke: "10px rgba(0,0,0,0.85)",
              paintOrder: "stroke fill",
              textShadow: active ? `0 0 30px ${C.accent}` : "0 6px 20px rgba(0,0,0,0.5)",
            }}
          >
            {t.text.toUpperCase()}
          </span>
        );
      })}
    </div>
  );
};

export const fadeOut = (f: number, end: number, len = 10) => interpolate(f, [end - len, end], [1, 0], clamp);
export const appear = (f: number, start: number, len = 12) => interpolate(f, [start, start + len], [0, 1], { ...clamp, easing: ease });
