/**
 * Druckerwacht – English HYPE edit, 9:16. Fast cuts on a fixed 120-BPM grid (1 beat = 15 frames),
 * so any 120/60/240-BPM track lines up. Word slams with flash + shockwave, zoom-blur cuts,
 * 3D swing-ins and particle bursts. Everything comes to a complete rest after each move (no jitter).
 * Voice-over: same English clips as PromoEN (public/voice-en). No music – added on upload.
 */
import { Audio } from "@remotion/media";
import type { Caption } from "@remotion/captions";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, Series, staticFile, useCurrentFrame } from "remotion";
import meta from "../public/voice-en/meta.json";
import cap1 from "../public/voice-en/s1-hook.json";
import cap2 from "../public/voice-en/s2-live.json";
import cap3 from "../public/voice-en/s3-fleet.json";
import cap4 from "../public/voice-en/s4-sleep.json";
import cap5 from "../public/voice-en/s5-ai.json";
import cap6 from "../public/voice-en/s6-stats.json";
import cap7 from "../public/voice-en/s7-end.json";
import { Backdrop, C, Captions } from "./ui";

export const FPS = 30;
export const BEAT = 15; // 120 BPM
const BAR = BEAT * 2; // cut unit: 1 s
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const secs = Object.fromEntries((meta as { id: string; seconds: number }[]).map((m) => [m.id, m.seconds]));
const IDS = ["s1-hook", "s2-live", "s3-fleet", "s4-sleep", "s5-ai", "s6-stats", "s7-end"];
const MIN_BARS: Record<string, number> = { "s1-hook": 3, "s2-live": 7, "s3-fleet": 6, "s4-sleep": 6, "s5-ai": 7, "s6-stats": 6, "s7-end": 5 };
/** Scene length: voice + a little air, rounded up to whole bars (keeps every cut on the beat) */
export const hypeFrames = (id: string) => Math.max(MIN_BARS[id], Math.ceil(((secs[id] + 0.3) * FPS) / BAR)) * BAR;
export const hypeTotal = () => IDS.reduce((a, id) => a + hypeFrames(id), 0);

// ---------------------------------------------------------------- effects

const Sfx: React.FC<{ at: number; src: string; volume?: number }> = ({ at, src, volume = 0.6 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={45} layout="none">
    <Audio src={staticFile(`sfx/${src}`)} volume={volume} />
  </Sequence>
);

const Flash: React.FC<{ at: number; strength?: number; color?: string }> = ({ at, strength = 0.75, color = "#fff" }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 1, at + 7], [0, strength, 0], cl);
  return o > 0 ? <AbsoluteFill style={{ backgroundColor: color, opacity: o, pointerEvents: "none" }} /> : null;
};

const Shockwave: React.FC<{ at: number; x?: number; y?: number; color?: string }> = ({ at, x = 540, y = 900, color = C.accentLight }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0 || t > 16) return null;
  const r = interpolate(t, [0, 16], [40, 900], { ...cl, easing: out });
  return <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", border: `${Math.round(interpolate(t, [0, 16], [26, 2], cl))}px solid ${color}`, opacity: interpolate(t, [0, 16], [0.9, 0], cl) }} />;
};

const Sparks: React.FC<{ at: number; x?: number; y?: number; n?: number }> = ({ at, x = 540, y = 900, n = 22 }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0 || t > 24) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + i;
        const d = interpolate(t, [0, 24], [0, 260 + (i % 5) * 70], { ...cl, easing: out });
        return <div key={i} style={{ position: "absolute", left: Math.round(x + Math.cos(a) * d), top: Math.round(y + Math.sin(a) * d), width: 12, height: 12, borderRadius: 6, background: i % 3 ? C.accentLight : "#fff", opacity: interpolate(t, [0, 24], [1, 0], cl), boxShadow: `0 0 18px ${C.accent}` }} />;
      })}
    </>
  );
};

/** Giant word that slams in on a beat, then clears out */
const Slam: React.FC<{ at: number; dur: number; text: string; size?: number; y?: number; color?: string; sub?: string; noSfx?: boolean }> = ({ at, dur, text, size = 190, y = 760, color = C.text, sub, noSfx }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < -1 || t > dur) return null;
  const s = interpolate(t, [0, 6], [2.4, 1], { ...cl, easing: out });
  const o = interpolate(t, [0, 2, dur - 4, dur], [0, 1, 1, 0], cl);
  const exit = interpolate(t, [dur - 4, dur], [1, 0.85], cl);
  const scale = s * exit;
  return (
    <>
      <div style={{ position: "absolute", left: 40, right: 40, top: y, textAlign: "center", fontFamily: C.font, fontWeight: 900, fontSize: size, lineHeight: 0.95, letterSpacing: "-0.05em", color, textTransform: "uppercase", opacity: o, scale: Math.abs(scale - 1) < 0.002 ? undefined : String(scale), filter: t < 5 ? `blur(${Math.round((5 - t) * 3)}px)` : undefined, textShadow: `0 0 60px ${C.accent}88, 0 20px 60px rgba(0,0,0,0.6)` }}>
        {text}
        {sub && <div style={{ fontSize: size * 0.32, letterSpacing: "0", fontWeight: 800, color: C.accentLight, marginTop: 20 }}>{sub}</div>}
      </div>
      <Flash at={at} strength={0.55} />
      <Shockwave at={at} y={y + size / 2} />
      {!noSfx && <Sfx at={at} src="impact.wav" volume={0.55} />}
    </>
  );
};

/** Zoom-blur in at the start, zoom-blur out at the end of a scene; a punch-zoom on every bar */
const SceneWrap: React.FC<{ dur: number; children: React.ReactNode; night?: boolean }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  const enter = interpolate(f, [0, 6], [0, 1], { ...cl, easing: out });
  const exit = interpolate(f, [dur - 5, dur], [0, 1], { ...cl, easing: Easing.in(Easing.cubic) });
  const barT = f % BAR;
  const punch = f > 6 && f < dur - 6 ? interpolate(barT, [0, 8], [1.035, 1], { ...cl, easing: out }) : 1;
  const scale = (1.3 - 0.3 * enter) * (1 + 0.25 * exit) * punch;
  const blur = Math.round((1 - enter) * 16 + exit * 18);
  return (
    <AbsoluteFill style={{ scale: Math.abs(scale - 1) < 0.002 ? undefined : String(scale), filter: blur ? `blur(${blur}px)` : undefined, opacity: 1 - exit * 0.6 }}>
      {children}
    </AbsoluteFill>
  );
};

/** Speed streaks behind everything, only while moving fast (scene start) */
const Streaks: React.FC<{ until?: number }> = ({ until = 12 }) => {
  const f = useCurrentFrame();
  if (f > until) return null;
  return (
    <>
      {Array.from({ length: 14 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: (i * 137) % 1080, top: Math.round(((i * 271 + f * 140) % 2400) - 300), width: 4, height: 260, borderRadius: 2, background: `linear-gradient(180deg, transparent, ${C.accent}aa, transparent)`, opacity: interpolate(f, [0, until], [0.8, 0], cl) }} />
      ))}
    </>
  );
};

/** Card that swings in in 3D from a side, then stays perfectly still */
const Swing: React.FC<{ at: number; from?: "left" | "right" | "bottom"; x?: number; y: number; w?: number; h: number; children: React.ReactNode; shine?: boolean }> = ({ at, from = "bottom", x = 80, y, w = 920, h, children, shine = true }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [at, at + 9], [0, 1], { ...cl, easing: out });
  if (f < at) return null;
  const done = t >= 0.999;
  const dx = from === "left" ? -700 : from === "right" ? 700 : 0;
  const dy = from === "bottom" ? 500 : 0;
  const ry = from === "left" ? -55 : from === "right" ? 55 : 0;
  const rx = from === "bottom" ? 45 : 0;
  const sh = interpolate(f, [at + 6, at + 22], [-40, 140], cl);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, perspective: 1400 }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 40,
          overflow: "hidden",
          position: "relative",
          fontFamily: C.font,
          color: C.text,
          fontVariantNumeric: "tabular-nums",
          background: "linear-gradient(160deg, rgba(255,255,255,0.10), rgba(255,255,255,0.03))",
          border: "1.5px solid rgba(255,255,255,0.14)",
          boxShadow: `0 40px 120px rgba(0,0,0,0.55), 0 0 60px ${C.accent}22`,
          opacity: Math.min(1, t * 1.5),
          translate: done ? undefined : `${Math.round(dx * (1 - t))}px ${Math.round(dy * (1 - t))}px`,
          rotate: done ? undefined : ry ? `y ${ry * (1 - t)}deg` : `x ${rx * (1 - t)}deg`,
          filter: done ? undefined : `blur(${Math.round((1 - t) * 10)}px)`,
        }}
      >
        {children}
        {shine && sh < 140 && <div style={{ position: "absolute", top: 0, bottom: 0, left: `${sh}%`, width: "30%", background: "linear-gradient(100deg, transparent, rgba(255,255,255,0.16), transparent)" }} />}
      </div>
      <Sfx at={at} src="swish.wav" volume={0.45} />
    </div>
  );
};

const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: C.dim }}>{children}</div>;
const num = (f: number, a: number, b: number, from: number, to: number) => Math.round(interpolate(f, [a, b], [from, to], { ...cl, easing: out }));

const Ring: React.FC<{ size: number; pct: number; children?: React.ReactNode }> = ({ size, pct, children }) => {
  const st = 28, r = (size - st) / 2, c = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ rotate: "-90deg" }}>
        <defs>
          <linearGradient id="hr" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={C.accentLight} />
            <stop offset="1" stopColor={C.accent} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.08)" strokeWidth={st} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke="url(#hr)" strokeWidth={st} fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} style={{ filter: `drop-shadow(0 0 22px ${C.accent})` }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", fontVariantNumeric: "tabular-nums" }}>{children}</div>
    </div>
  );
};

const VO: React.FC<{ id: string; caps: Caption[]; top?: number }> = ({ id, caps, top = 1500 }) => (
  <>
    <Sequence from={2} layout="none">
      <Audio src={staticFile(`voice-en/${id}.mp3`)} />
    </Sequence>
    <Captions captions={caps} offset={2} top={top} />
  </>
);

// ---------------------------------------------------------------- scenes

export const HypeHook: React.FC = () => {
  const f = useCurrentFrame();
  const n = hypeFrames("s1-hook");
  const words = ["YOUR", "3D PRINTER", "CAN DO", "WAY MORE."];
  const printAt = BEAT * 4;
  const layers = Math.min(14, Math.max(0, Math.floor((f - printAt) / 1.6)));
  const nozzleX = Math.round(540 + Math.sin(f / 2.2) * 170);
  return (
    <SceneWrap dur={n}>
      <Backdrop />
      <Streaks />
      {words.map((w, i) => (
        <Slam key={w} at={i * BEAT} dur={BEAT} text={w} size={i === 3 ? 200 : 170} color={i === 3 ? C.accent : C.text} />
      ))}
      {f >= printAt && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="hl" x1="0" x2="1">
              <stop offset="0" stopColor="#b85e40" />
              <stop offset="0.5" stopColor={C.accentLight} />
              <stop offset="1" stopColor="#b85e40" />
            </linearGradient>
          </defs>
          <rect x={240} y={1260} width={600} height={24} rx={12} fill="rgba(255,255,255,0.12)" />
          {Array.from({ length: layers }, (_, i) => {
            const w = 300 + Math.sin(i / 2.4) * 80 + i * 6;
            return <rect key={i} x={540 - w / 2} y={1250 - (i + 1) * 30} width={w} height={25} rx={12} fill="url(#hl)" />;
          })}
          <g transform={`translate(${nozzleX}, ${1250 - (layers + 1) * 30 - 120})`}>
            <rect x={-70} y={-60} width={140} height={70} rx={14} fill="#f5f4ef" />
            <path d="M -40 10 L 40 10 L 16 60 L -16 60 Z" fill="#e5e3dc" />
            <circle cx={0} cy={72} r={12} fill={C.accent} style={{ filter: `drop-shadow(0 0 20px ${C.accent})` }} />
          </g>
        </svg>
      )}
      <Flash at={printAt} strength={0.4} />
      <Sfx at={printAt} src="impact.wav" volume={0.4} />
      <VO id="s1-hook" caps={cap1 as Caption[]} />
    </SceneWrap>
  );
};

export const HypeLive: React.FC = () => {
  const f = useCurrentFrame();
  const n = hypeFrames("s2-live");
  const ringAt = BEAT * 2, tempAt = BEAT * 6, doneAt = BEAT * 10;
  const pct = num(f, ringAt + 2, ringAt + 22, 0, 47);
  return (
    <SceneWrap dur={n}>
      <Backdrop />
      <Streaks />
      <Slam at={0} dur={BEAT * 2} text="LIVE." size={300} color={C.accent} y={700} />
      {f >= ringAt && f < tempAt && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", justifyContent: "center", scale: f < ringAt + 8 ? String(interpolate(f, [ringAt, ringAt + 8], [0.5, 1], { ...cl, easing: out })) : undefined }}>
            <Ring size={640} pct={pct}>
              <div style={{ fontFamily: C.font, fontSize: 200, fontWeight: 900, color: C.text, letterSpacing: "-0.05em" }}>
                {pct}
                <span style={{ fontSize: 90, color: C.accent }}>%</span>
              </div>
              <div style={{ fontFamily: C.font, fontSize: 36, color: C.dim }}>Cable_Holder_v3</div>
            </Ring>
          </div>
          <Shockwave at={ringAt + 22} y={700} />
          <Sparks at={ringAt + 22} y={700} />
          <Sfx at={ringAt + 22} src="impact.wav" volume={0.35} />
        </>
      )}
      {f >= tempAt && f < doneAt && (
        <>
          <Swing at={tempAt} from="left" y={460} h={330}>
            <div style={{ padding: 44 }}>
              <Label>Nozzle</Label>
              <div style={{ fontSize: 170, fontWeight: 900, letterSpacing: "-0.04em" }}>
                {num(f, tempAt, tempAt + 24, 24, 215)}
                <span style={{ fontSize: 60, color: C.dim }}> °C</span>
              </div>
            </div>
          </Swing>
          <Swing at={tempAt + BEAT} from="right" y={830} h={330}>
            <div style={{ padding: 44 }}>
              <Label>Bed</Label>
              <div style={{ fontSize: 170, fontWeight: 900, letterSpacing: "-0.04em" }}>
                {num(f, tempAt + BEAT, tempAt + BEAT + 24, 22, 60)}
                <span style={{ fontSize: 60, color: C.dim }}> °C</span>
              </div>
            </div>
          </Swing>
        </>
      )}
      <Slam at={doneAt} dur={n - doneAt} text="9:41 PM" size={230} y={640} sub="done – to the minute" />
      <VO id="s2-live" caps={cap2 as Caption[]} />
    </SceneWrap>
  );
};

const Printer: React.FC<{ name: string; pct: number | null; f0: number; status: string }> = ({ name, pct, f0, status }) => {
  const f = useCurrentFrame();
  const fill = pct == null ? 0 : interpolate(f, [f0 + 4, f0 + 22], [0, pct], { ...cl, easing: out });
  return (
    <div style={{ padding: "34px 44px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <span style={{ width: 24, height: 24, borderRadius: 12, background: "#4caf7a", boxShadow: "0 0 16px #4caf7a" }} />
        <span style={{ fontSize: 52, fontWeight: 900 }}>{name}</span>
        <span style={{ marginLeft: "auto", fontSize: 30, fontWeight: 800, color: pct == null ? C.dim : C.accentLight }}>{status}</span>
      </div>
      {pct != null && (
        <div style={{ marginTop: 26, height: 22, borderRadius: 11, background: "rgba(255,255,255,0.08)" }}>
          <div style={{ width: `${fill}%`, height: "100%", borderRadius: 11, background: `linear-gradient(90deg, #b85e40, ${C.accentLight})`, boxShadow: `0 0 24px ${C.accent}` }} />
        </div>
      )}
    </div>
  );
};

export const HypeFleet: React.FC = () => {
  const n = hypeFrames("s3-fleet");
  const c0 = BEAT * 2;
  const brands = ["CREALITY", "KLIPPER", "OCTOPRINT", "PRUSA"];
  const b0 = BEAT * 8;
  return (
    <SceneWrap dur={n}>
      <Backdrop />
      <Streaks />
      <Slam at={0} dur={BEAT * 2} text="ALL YOUR PRINTERS." size={150} y={640} />
      {useCurrentFrame() < b0 && (
        <>
          <Swing at={c0} from="left" y={420} h={210}>
            <Printer name="Ender 3 V3 KE" pct={47} f0={c0} status="47 %" />
          </Swing>
          <Swing at={c0 + BEAT} from="right" y={670} h={210}>
            <Printer name="Voron 2.4" pct={63} f0={c0 + BEAT} status="63 %" />
          </Swing>
          <Swing at={c0 + BEAT * 2} from="left" y={920} h={170}>
            <Printer name="Prusa MK4" pct={null} f0={c0 + BEAT * 2} status="Ready" />
          </Swing>
          <Slam at={c0 + BEAT * 4} dur={BEAT * 2} text="ONE APP." size={170} y={1130} color={C.accent} />
        </>
      )}
      {brands.map((b, i) => (
        <Slam key={b} at={b0 + i * BEAT} dur={i === brands.length - 1 ? n - (b0 + i * BEAT) : BEAT} text={b} size={b.length > 8 ? 150 : 180} y={700} color={i % 2 ? C.accent : C.text} />
      ))}
      <VO id="s3-fleet" caps={cap3 as Caption[]} />
    </SceneWrap>
  );
};

const Fan: React.FC<{ angle: number; on: boolean }> = ({ angle, on }) => (
  <svg width={190} height={190} viewBox="-60 -60 120 120" style={{ rotate: `${angle}deg` }}>
    {[0, 72, 144, 216, 288].map((a) => (
      <path key={a} d="M0 -6 C 18 -40, 44 -40, 46 -18 C 30 -14, 14 -8, 0 -6 Z" fill={on ? "#f5f4ef" : "#8f86c9"} transform={`rotate(${a})`} />
    ))}
    <circle r={12} fill={on ? C.accent : "#6d4fe0"} />
  </svg>
);

export const HypeSleep: React.FC = () => {
  const f = useCurrentFrame();
  const n = hypeFrames("s4-sleep");
  const selAt = BEAT * 2, sw = BEAT * 3, fansAt = BEAT * 5, offAt = BEAT * 8;
  const night = interpolate(f, [sw, sw + 10], [0, 1], { ...cl, easing: inOut });
  const modes = ["20%", "25%", "50%", "75%", "100%", "125%", "150%"];
  const cellW = 840 / 7;
  const idx = interpolate(f, [sw, sw + 8], [4, 0], { ...cl, easing: out });
  let angle = 0;
  for (let i = fansAt; i < f; i++) angle += 30 * interpolate(i, [fansAt + 4, offAt - 2], [1, 0], { ...cl, easing: Easing.bezier(0.3, 0, 0.6, 1) });
  const fansOn = f < offAt - 2;
  return (
    <SceneWrap dur={n}>
      <Backdrop />
      <AbsoluteFill style={{ opacity: night, background: "radial-gradient(900px 800px at 50% 25%, #4b36a8aa, transparent 70%), #0a0818" }} />
      {Array.from({ length: 30 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: (i * 397) % 1040 + 20, top: (i * 233) % 1300 + 40, width: 5, height: 5, borderRadius: 3, background: "#fff", opacity: night * (0.3 + 0.7 * Math.abs(Math.sin(f / 12 + i))) }} />
      ))}
      <Streaks />
      <Slam at={0} dur={BEAT * 2} text="DEEP SLEEP" size={190} y={680} color="#b9a8ff" />
      {f >= selAt && f < fansAt && (
        <Swing at={selAt} from="bottom" y={740} h={210} shine={false}>
          <div style={{ position: "absolute", left: 40, top: 40, width: 840, height: 130 }}>
            <div style={{ position: "absolute", top: 0, left: Math.round(idx * cellW), width: cellW, height: 130, borderRadius: 24, background: night > 0.5 ? "linear-gradient(180deg,#7d5ff0,#4b36a8)" : `linear-gradient(180deg, ${C.accent}, #b85e40)` }} />
            {modes.map((m, i) => (
              <div key={m} style={{ position: "absolute", left: i * cellW, top: 0, width: cellW, height: 130, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 900 }}>
                {m}
              </div>
            ))}
          </div>
        </Swing>
      )}
      {f >= sw && f < sw + 8 && <Flash at={sw} color="#6d4fe0" strength={0.6} />}
      <Sfx at={sw} src="impact.wav" volume={0.5} />
      {f >= fansAt && f < offAt && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 700, display: "flex", justifyContent: "space-around" }}>
          {[0, 40, 80].map((o) => (
            <div key={o} style={{ width: 240, height: 240, borderRadius: 50, background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(255,255,255,0.14)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Fan angle={Math.round(angle + o)} on={fansOn} />
            </div>
          ))}
        </div>
      )}
      <Slam at={offAt} dur={n - offAt} text="ALL FANS OFF" size={150} y={700} color="#b9a8ff" sub="20 % speed · whisper quiet" />
      <VO id="s4-sleep" caps={cap4 as Caption[]} />
    </SceneWrap>
  );
};

export const HypeAi: React.FC = () => {
  const f = useCurrentFrame();
  const n = hypeFrames("s5-ai");
  const typeAt = BEAT * 2, press = BEAT * 5, buildAt = BEAT * 6, fused = BEAT * 11;
  const prompt = "Add a hook on the front";
  const typed = prompt.slice(0, Math.round(interpolate(f, [typeAt + 2, press - 3], [0, prompt.length], cl)));
  const grow = interpolate(f, [buildAt + 2, fused - 4], [0, 1], { ...cl, easing: Easing.bezier(0.5, 0, 0.3, 1) });
  const swing = interpolate(f, [buildAt, buildAt + 12], [-35, 0], { ...cl, easing: out });
  const hook = "M 520 980 L 520 1040 L 600 1040 Q 640 1040 640 1080 L 640 1150 Q 640 1230 580 1230 Q 520 1230 520 1170";
  return (
    <SceneWrap dur={n}>
      <Backdrop />
      <Streaks />
      <Slam at={0} dur={BEAT * 2} text="JUST SAY IT." size={180} y={680} />
      {f >= typeAt && f < buildAt && (
        <Swing at={typeAt} from="bottom" y={760} h={170}>
          <div style={{ display: "flex", alignItems: "center", height: "100%", padding: "0 30px 0 44px", gap: 20 }}>
            <span style={{ fontSize: 44, color: C.accent }}>✦</span>
            <span style={{ fontSize: 50, fontWeight: 700, flex: 1 }}>
              {typed}
              <span style={{ color: C.accent, opacity: Math.floor(f / 6) % 2 }}>|</span>
            </span>
            <span style={{ padding: "24px 38px", borderRadius: 28, fontSize: 40, fontWeight: 900, color: "#fff", background: `linear-gradient(180deg, ${C.accent}, #b85e40)`, scale: f >= press && f < press + 6 ? "0.86" : undefined }}>Build</span>
          </div>
        </Swing>
      )}
      <Sfx at={press - BEAT} src="riser.wav" volume={0.45} />
      <Flash at={press} strength={0.8} />
      <Shockwave at={press} y={845} />
      <Sfx at={press} src="impact.wav" volume={0.6} />
      {f >= buildAt && (
        <div style={{ position: "absolute", inset: 0, perspective: 1600 }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, rotate: Math.abs(swing) < 0.05 ? undefined : `y ${swing}deg`, transformOrigin: "540px 1040px" }}>
            <defs>
              <linearGradient id="hf" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#e58b68" />
                <stop offset="1" stopColor="#a8532f" />
              </linearGradient>
              <linearGradient id="hh" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor={C.accentLight} />
                <stop offset="1" stopColor={C.accent} />
              </linearGradient>
            </defs>
            <ellipse cx={540} cy={1340} rx={330} ry={34} fill="rgba(0,0,0,0.45)" />
            <path d="M 300 760 L 330 740 L 330 1290 L 300 1310 Z" fill="#7d3d24" />
            <path d="M 300 760 L 330 740 L 790 740 L 760 760 Z" fill="#f0a283" />
            <path d="M 300 760 L 760 760 L 760 1310 L 300 1310 Z" fill="url(#hf)" />
            <path d={hook} fill="none" stroke="url(#hh)" strokeWidth={50} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={900} strokeDashoffset={900 * (1 - grow)} style={{ filter: `drop-shadow(0 0 ${Math.round(24 * grow)}px ${C.accent})` }} />
          </svg>
          {f < fused && <div style={{ position: "absolute", left: 260, width: 560, top: 740 + ((f - buildAt) * 22) % 570, height: 5, background: `linear-gradient(90deg, transparent, ${C.accentLight}, transparent)` }} />}
          <Sparks at={buildAt + 10} x={600} y={1080} n={16} />
          <Sparks at={buildAt + 30} x={640} y={1160} n={16} />
        </div>
      )}
      <Slam at={fused} dur={n - fused} text="FUSED ✓" size={190} y={430} color={C.accent} sub="ready to slice" />
      <VO id="s5-ai" caps={cap5 as Caption[]} top={1520} />
    </SceneWrap>
  );
};

export const HypeStats: React.FC = () => {
  const f = useCurrentFrame();
  const n = hypeFrames("s6-stats");
  const barsAt = BEAT * 2, rateAt = BEAT * 5, powerAt = BEAT * 7, dogAt = BEAT * 9;
  const bars = [3.2, 5.1, 2.4, 6.8, 4.4, 7.6, 5.9];
  return (
    <SceneWrap dur={n}>
      <Backdrop />
      <Streaks />
      <Slam at={0} dur={BEAT * 2} text="STATS." size={260} y={680} color={C.accent} />
      {f >= barsAt && f < rateAt && (
        <div style={{ position: "absolute", left: 100, right: 100, top: 520, height: 700, display: "flex", alignItems: "flex-end", gap: 30 }}>
          {bars.map((b, i) => (
            <div key={i} style={{ flex: 1, height: Math.round(interpolate(f, [barsAt + i * 2, barsAt + i * 2 + 10], [0, b * 85], { ...cl, easing: Easing.back(1.6) })), borderRadius: 18, background: `linear-gradient(180deg, ${C.accentLight}, #b85e40)`, boxShadow: `0 0 30px ${C.accent}66` }} />
          ))}
        </div>
      )}
      <Slam at={rateAt} dur={BEAT * 2} text={`${num(f, rateAt, rateAt + 12, 0, 94)}%`} size={300} y={620} sub="success rate" />
      <Slam at={powerAt} dur={BEAT * 2} text={`€${interpolate(f, [powerAt, powerAt + 12], [0, 1.84], { ...cl, easing: out }).toFixed(2)}`} size={280} y={620} color={C.accent} sub="power this month" />
      {f >= dogAt && (
        <Swing at={dogAt} from="bottom" y={620} h={420}>
          <div style={{ padding: 44 }}>
            <Label>AI watchdog</Label>
            <div style={{ position: "relative", marginTop: 24, height: 190, borderRadius: 24, background: "linear-gradient(160deg,#2a2a2a,#151515)", overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 330, top: 80, width: 170, height: 80, borderRadius: 12, background: "#8c4a32" }} />
              <div style={{ position: "absolute", left: ((f - dogAt) * 26) % 840, top: 0, width: 8, height: "100%", background: "linear-gradient(180deg, transparent, #4caf7a, transparent)", boxShadow: "0 0 24px #4caf7a" }} />
            </div>
            <div style={{ fontSize: 58, fontWeight: 900, marginTop: 24, color: "#7ee0a8" }}>✓ Print looks good</div>
          </div>
        </Swing>
      )}
      <VO id="s6-stats" caps={cap6 as Caption[]} />
    </SceneWrap>
  );
};

export const HypeEnd: React.FC = () => {
  const f = useCurrentFrame();
  const n = hypeFrames("s7-end");
  const logo = interpolate(f, [0, 7], [3, 1], { ...cl, easing: out });
  const nameAt = BEAT * 2, freeAt = BEAT * 4, platAt = BEAT * 5;
  const glow = 0.5 + 0.5 * Math.sin(f / 8);
  return (
    <SceneWrap dur={n + 10}>
      <Backdrop />
      <Streaks />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center" }}>
        <Img src={staticFile("logo.png")} style={{ width: 300, height: 300, borderRadius: 70, scale: Math.abs(logo - 1) < 0.002 ? undefined : String(logo), opacity: interpolate(f, [0, 3], [0, 1], cl), boxShadow: `0 0 ${Math.round(80 + glow * 70)}px ${C.accent}aa` }} />
      </div>
      <Flash at={0} />
      <Shockwave at={2} y={450} />
      <Sparks at={2} y={450} n={28} />
      <Sfx at={0} src="impact.wav" volume={0.6} />
      {f >= nameAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 680, textAlign: "center", fontFamily: C.font, fontWeight: 900, fontSize: 140, letterSpacing: "-0.04em", color: C.text }}>
          {"Druckerwacht".split("").map((ch, i) => {
            const t = interpolate(f, [nameAt + i, nameAt + i + 5], [0, 1], { ...cl, easing: out });
            return (
              <span key={i} style={{ display: "inline-block", opacity: t, translate: t >= 0.999 ? undefined : `0px ${Math.round((1 - t) * 80)}px` }}>
                {ch}
              </span>
            );
          })}
        </div>
      )}
      <Slam at={freeAt} dur={n - freeAt} text="FREE" size={210} y={880} color={C.accent} noSfx />
      <Sfx at={freeAt} src="impact.wav" volume={0.45} />
      {f >= platAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1130, textAlign: "center", fontFamily: C.font, fontWeight: 800, fontSize: 56, color: C.text, opacity: interpolate(f, [platAt, platAt + 5], [0, 1], cl) }}>
          Windows · Mac · Linux
          <div style={{ fontSize: 38, fontWeight: 600, color: C.dim, marginTop: 24 }}>pk1310oo.github.io/druckerwacht</div>
        </div>
      )}
      <VO id="s7-end" caps={cap7 as Caption[]} top={1330} />
    </SceneWrap>
  );
};

// ---------------------------------------------------------------- whole edit

export const PromoHype: React.FC = () => {
  const comps = [HypeHook, HypeLive, HypeFleet, HypeSleep, HypeAi, HypeStats, HypeEnd];
  let t = 0;
  const cuts: number[] = [];
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Series>
        {IDS.map((id, i) => {
          const Comp = comps[i];
          cuts.push(t);
          t += hypeFrames(id);
          return (
            <Series.Sequence key={id} name={id} durationInFrames={hypeFrames(id)}>
              <Comp />
            </Series.Sequence>
          );
        })}
      </Series>
      {cuts.slice(1).map((c) => (
        <Sequence key={c} from={c - 5} durationInFrames={30} layout="none">
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.5} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
