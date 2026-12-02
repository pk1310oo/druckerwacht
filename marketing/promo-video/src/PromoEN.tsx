/**
 * Druckerwacht – English promo, 9:16, fully animated (no screenshots):
 * the app's elements are rebuilt as motion graphics, with AI voice-over and word captions.
 * No background music – that is added on upload.
 */
import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import type { Caption } from "@remotion/captions";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import meta from "../public/voice-en/meta.json";
import cap1 from "../public/voice-en/s1-hook.json";
import cap2 from "../public/voice-en/s2-live.json";
import cap3 from "../public/voice-en/s3-fleet.json";
import cap4 from "../public/voice-en/s4-sleep.json";
import cap5 from "../public/voice-en/s5-ai.json";
import cap6 from "../public/voice-en/s6-stats.json";
import cap7 from "../public/voice-en/s7-end.json";
import { Backdrop, C, Captions, Headline, Pill, PillRow } from "./ui";

export const FPS = 30;
const VOICE_START = 8;
const PAD = 0.55;
const TRANS = 14;
const secs = Object.fromEntries((meta as { id: string; seconds: number }[]).map((m) => [m.id, m.seconds]));
const SCENES = [
  { id: "s1-hook", extra: 0.2 },
  { id: "s2-live", extra: 0.3 },
  { id: "s3-fleet", extra: 0 },
  { id: "s4-sleep", extra: 0.6 },
  { id: "s5-ai", extra: 1.4 },
  { id: "s6-stats", extra: 0.2 },
  { id: "s7-end", extra: 1.6 },
];
const extraOf = (id: string) => SCENES.find((s) => s.id === id)!.extra;
export const enFrames = (id: string) => Math.round((secs[id] + PAD + extraOf(id)) * FPS) + VOICE_START;
export const enTotal = () => SCENES.reduce((a, s) => a + enFrames(s.id), 0) - TRANS * (SCENES.length - 1);

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const smooth = Easing.bezier(0.65, 0, 0.35, 1);
const out = Easing.bezier(0.16, 1, 0.3, 1);

const Voice: React.FC<{ id: string; captions: Caption[]; capTop?: number }> = ({ id, captions, capTop = 1480 }) => (
  <>
    <Sequence from={VOICE_START} layout="none">
      <Audio src={staticFile(`voice-en/${id}.mp3`)} />
    </Sequence>
    <Captions captions={captions} offset={VOICE_START} top={capTop} />
  </>
);

/** Glass card that floats in */
const Card: React.FC<{ x?: number; y: number; w?: number; h: number; delay?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x = 80, y, w = 920, h, delay = 0, children, style }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - delay, fps, config: { damping: 22, mass: 0.8 } });
  const settled = s > 0.995;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 40,
        background: "linear-gradient(160deg, rgba(255,255,255,0.09), rgba(255,255,255,0.03))",
        border: "1.5px solid rgba(255,255,255,0.12)",
        boxShadow: `0 40px 120px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.08)`,
        backdropFilter: "blur(20px)",
        opacity: Math.min(1, s),
        translate: settled ? undefined : `0px ${Math.round((1 - s) * 140)}px`,
        scale: settled ? undefined : String(0.92 + 0.08 * s),
        fontFamily: C.font,
        fontVariantNumeric: "tabular-nums",
        color: C.text,
        overflow: "hidden",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Label: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: C.dim, ...style }}>{children}</div>
);

const count = (f: number, from: number, to: number, a: number, b: number) => Math.round(interpolate(f, [a, b], [from, to], { ...cl, easing: out }));

/** Progress ring */
const Ring: React.FC<{ size: number; pct: number; stroke?: number; color?: string; children?: React.ReactNode }> = ({ size, pct, stroke = 26, color = C.accent, children }) => {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ rotate: "-90deg" }}>
        <defs>
          <linearGradient id={`rg${size}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={C.accentLight} />
            <stop offset="1" stopColor={color} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={`url(#rg${size})`} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} style={{ filter: `drop-shadow(0 0 18px ${color})` }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>{children}</div>
    </div>
  );
};

// ---------------------------------------------------------------- 1 Hook: a printer drawing layers

export const HookEN: React.FC = () => {
  const f = useCurrentFrame();
  const layers = Math.min(16, Math.floor(f / 4.5));
  const nozzleX = 540 + Math.sin(f / 5) * 150 * (0.6 + 0.4 * Math.cos(layers / 3));
  const baseY = 1300;
  const lh = 28;
  return (
    <AbsoluteFill>
      <Backdrop />
      <Headline text="Your 3D printer can do way more." accent={["more."]} size={108} top={280} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="lay" x1="0" x2="1">
            <stop offset="0" stopColor="#b85e40" />
            <stop offset="0.5" stopColor={C.accentLight} />
            <stop offset="1" stopColor="#b85e40" />
          </linearGradient>
        </defs>
        {/* bed */}
        <rect x={240} y={baseY + 10} width={600} height={24} rx={12} fill="rgba(255,255,255,0.12)" />
        {/* printed vase, layer by layer */}
        {Array.from({ length: layers }, (_, i) => {
          const w = 260 + Math.sin(i / 2.6) * 70 + i * 6;
          const pop = interpolate(f, [i * 4.5, i * 4.5 + 6], [0, 1], cl);
          return <rect key={i} x={540 - w / 2} y={baseY - (i + 1) * lh} width={w * pop} height={lh - 5} rx={12} fill="url(#lay)" opacity={0.55 + 0.45 * (i / 16)} />;
        })}
        {/* nozzle */}
        <g transform={`translate(${nozzleX}, ${baseY - (layers + 1) * lh - 120})`}>
          <rect x={-70} y={-60} width={140} height={70} rx={14} fill="#f5f4ef" />
          <path d="M -40 10 L 40 10 L 16 60 L -16 60 Z" fill="#e5e3dc" />
          <circle cx={0} cy={72} r={10} fill={C.accent} style={{ filter: `drop-shadow(0 0 16px ${C.accent})` }} />
        </g>
      </svg>
      <Voice id="s1-hook" captions={cap1 as Caption[]} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2 Live

export const LiveEN: React.FC = () => {
  const f = useCurrentFrame();
  const n = enFrames("s2-live");
  const pct = interpolate(f, [10, 60], [0, 47], { ...cl, easing: out }) + Math.max(0, f - 60) * 0.02;
  const chart = interpolate(f, [n * 0.45, n * 0.85], [0, 1], { ...cl, easing: smooth });
  const pts = Array.from({ length: 30 }, (_, i) => [40 + i * 28.5, 150 - (Math.sin(i / 2.2) * 30 + Math.sin(i / 0.9) * 10 + 60)]);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
  return (
    <AbsoluteFill>
      <Backdrop />
      <Headline text="Every print. Live." accent={["Live."]} size={104} />
      <Card y={470} h={560} delay={2}>
        <div style={{ position: "absolute", left: 50, top: 50 }}>
          <Ring size={400} pct={pct}>
            <div style={{ fontSize: 120, fontWeight: 800, letterSpacing: "-0.04em" }}>
              {Math.round(pct)}
              <span style={{ fontSize: 56, color: C.accent }}>%</span>
            </div>
            <div style={{ fontSize: 28, color: C.dim }}>Layer {count(f, 0, 112, 10, 60)} / 240</div>
          </Ring>
        </div>
        <div style={{ position: "absolute", left: 500, top: 70, right: 40 }}>
          <Label>Now printing</Label>
          <div style={{ fontSize: 38, fontWeight: 700, marginTop: 12, lineHeight: 1.2 }}>Cable_Holder_v3</div>
          <div style={{ marginTop: 40, opacity: interpolate(f, [40, 55], [0, 1], cl) }}>
            <Label>Done at</Label>
            <div style={{ fontSize: 64, fontWeight: 800, marginTop: 6 }}>9:41 PM</div>
          </div>
          <div style={{ marginTop: 34, opacity: interpolate(f, [55, 70], [0, 1], cl) }}>
            <Label>Remaining</Label>
            <div style={{ fontSize: 44, fontWeight: 700, marginTop: 6 }}>1 h 31 min</div>
          </div>
        </div>
      </Card>
      <Card y={1060} w={445} h={190} delay={14}>
        <div style={{ padding: 36 }}>
          <Label>Nozzle</Label>
          <div style={{ fontSize: 76, fontWeight: 800, marginTop: 8 }}>
            {count(f, 24, 215, 20, 75)}
            <span style={{ fontSize: 36, color: C.dim }}> °C</span>
          </div>
        </div>
      </Card>
      <Card x={555} y={1060} w={445} h={190} delay={20}>
        <div style={{ padding: 36 }}>
          <Label>Bed</Label>
          <div style={{ fontSize: 76, fontWeight: 800, marginTop: 8 }}>
            {count(f, 22, 60, 26, 75)}
            <span style={{ fontSize: 36, color: C.dim }}> °C</span>
          </div>
        </div>
      </Card>
      <svg width={920} height={190} style={{ position: "absolute", left: 80, top: 1270, opacity: chart > 0 ? 1 : 0 }}>
        <path d={d} fill="none" stroke={C.accent} strokeWidth={6} strokeLinecap="round" strokeDasharray={1200} strokeDashoffset={1200 * (1 - chart)} style={{ filter: `drop-shadow(0 0 10px ${C.accent})` }} />
      </svg>
      <Voice id="s2-live" captions={cap2 as Caption[]} capTop={1500} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3 Fleet

const PrinterCard: React.FC<{ y: number; delay: number; name: string; status: string; pct: number | null; extra: string; dot: string }> = ({ y, delay, name, status, pct, extra, dot }) => {
  const f = useCurrentFrame();
  const fill = pct == null ? 0 : interpolate(f, [delay + 10, delay + 45], [0, pct], { ...cl, easing: out });
  return (
    <Card y={y} h={200} delay={delay}>
      <div style={{ padding: "34px 44px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <span style={{ width: 22, height: 22, borderRadius: 11, background: dot, boxShadow: `0 0 16px ${dot}` }} />
          <span style={{ fontSize: 46, fontWeight: 800 }}>{name}</span>
          <span style={{ marginLeft: "auto", fontSize: 28, fontWeight: 700, padding: "8px 20px", borderRadius: 999, background: pct == null ? "rgba(255,255,255,0.08)" : `${C.accent}33`, color: pct == null ? C.dim : C.accentLight }}>{status}</span>
        </div>
        {pct != null ? (
          <>
            <div style={{ marginTop: 30, height: 18, borderRadius: 9, background: "rgba(255,255,255,0.08)" }}>
              <div style={{ width: `${fill}%`, height: "100%", borderRadius: 9, background: `linear-gradient(90deg, #b85e40, ${C.accentLight})`, boxShadow: `0 0 20px ${C.accent}` }} />
            </div>
            <div style={{ marginTop: 14, fontSize: 28, color: C.dim, display: "flex", justifyContent: "space-between" }}>
              <span>{Math.round(fill)} %</span>
              <span>{extra}</span>
            </div>
          </>
        ) : (
          <div style={{ marginTop: 34, fontSize: 30, color: C.dim }}>{extra}</div>
        )}
      </div>
    </Card>
  );
};

export const FleetEN: React.FC = () => {
  const n = enFrames("s3-fleet");
  return (
    <AbsoluteFill>
      <Backdrop />
      <Headline text="All your printers. One app." accent={["One", "app."]} size={96} />
      <PrinterCard y={560} delay={4} name="Ender 3 V3 KE" status="Printing" pct={47} extra="done 9:41 PM" dot="#4caf7a" />
      <PrinterCard y={790} delay={11} name="Voron 2.4" status="Printing" pct={63} extra="38 min left" dot="#4caf7a" />
      <PrinterCard y={1020} delay={18} name="Prusa MK4" status="Ready" pct={null} extra="Nozzle 25 °C · Bed 24 °C" dot="#4caf7a" />
      <PillRow top={1260}>
        {["Creality", "Klipper", "OctoPrint", "Prusa"].map((t, i) => (
          <Pill key={t} delay={Math.round(n * 0.42) + i * 6} size={36}>
            {t}
          </Pill>
        ))}
      </PillRow>
      <Voice id="s3-fleet" captions={cap3 as Caption[]} capTop={1420} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4 Deep Sleep

const Fan: React.FC<{ angle: number; on: number; label: string }> = ({ angle, on, label }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, width: 260 }}>
    <div style={{ width: 170, height: 170, borderRadius: 40, background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={120} height={120} viewBox="-60 -60 120 120" style={{ rotate: `${angle}deg` }}>
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} d="M0 -6 C 18 -40, 44 -40, 46 -18 C 30 -14, 14 -8, 0 -6 Z" fill={on > 0.5 ? "#f5f4ef" : "#8f86c9"} transform={`rotate(${a})`} />
        ))}
        <circle r={12} fill={on > 0.5 ? C.accent : "#6d4fe0"} />
      </svg>
    </div>
    <div style={{ fontFamily: C.font, fontSize: 30, color: C.dim, fontWeight: 600 }}>{label}</div>
    <div style={{ fontFamily: C.font, fontSize: 34, fontWeight: 800, color: on > 0.5 ? C.accentLight : "#b9a8ff" }}>{on > 0.5 ? "ON" : "OFF"}</div>
  </div>
);

export const SleepEN: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = enFrames("s4-sleep");
  const sw = Math.round(n * 0.3);
  const night = interpolate(f, [sw, sw + 25], [0, 1], { ...cl, easing: smooth });
  const modes = ["20%", "25%", "50%", "75%", "100%", "125%", "150%"];
  const names = ["Deep Sleep", "Whisper", "Quiet", "Calm", "Normal", "Fast", "Turbo"];
  const cellW = 840 / 7;
  const idx = interpolate(f, [sw, sw + 18], [4, 0], { ...cl, easing: out });
  // fan speed: full, then spins down to a stop
  const speed = interpolate(f, [sw, sw + 40], [1, 0], { ...cl, easing: Easing.bezier(0.3, 0, 0.6, 1) });
  let angle = 0;
  for (let i = 0; i < f; i++) angle += 24 * interpolate(i, [sw, sw + 40], [1, 0], { ...cl, easing: Easing.bezier(0.3, 0, 0.6, 1) });
  const moon = spring({ frame: f - sw - 6, fps, config: { damping: 14 } });
  return (
    <AbsoluteFill>
      <Backdrop />
      <AbsoluteFill style={{ opacity: night, background: "radial-gradient(900px 800px at 50% 25%, #4b36a8aa, transparent 70%), #0a0818" }} />
      {/* stars */}
      {Array.from({ length: 26 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: (i * 397) % 1040 + 20, top: (i * 233) % 520 + 40, width: 5, height: 5, borderRadius: 3, background: "#fff", opacity: night * (0.3 + 0.7 * Math.abs(Math.sin(f / 15 + i))) }} />
      ))}
      <div style={{ position: "absolute", right: 90, top: 140, width: 120, height: 120, borderRadius: 60, boxShadow: "inset -34px -10px 0 0 #e9e3ff", opacity: moon, translate: `0px ${(1 - moon) * 80}px`, filter: "drop-shadow(0 0 30px #b9a8ff)" }} />
      <Headline text="Deep Sleep Mode" accent={["Deep", "Sleep"]} size={110} top={250} />
      <Card y={560} h={210} delay={2}>
        <div style={{ position: "absolute", left: 40, top: 40, width: 840, height: 130 }}>
          <div style={{ position: "absolute", top: 0, left: idx * cellW, width: cellW, height: 130, borderRadius: 24, background: night > 0.5 ? "linear-gradient(180deg,#7d5ff0,#4b36a8)" : `linear-gradient(180deg, ${C.accent}, #b85e40)`, boxShadow: `0 10px 40px ${night > 0.5 ? "#6d4fe0" : C.accent}88` }} />
          {modes.map((m, i) => (
            <div key={m} style={{ position: "absolute", left: i * cellW, top: 0, width: cellW, height: 130, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <span style={{ fontSize: 34, fontWeight: 800 }}>{m}</span>
              <span style={{ fontSize: 20, color: "rgba(255,255,255,0.6)", whiteSpace: "nowrap" }}>{names[i]}</span>
            </div>
          ))}
        </div>
      </Card>
      <div style={{ position: "absolute", left: 80, right: 80, top: 840, display: "flex", justifyContent: "space-between" }}>
        <Fan angle={angle} on={speed} label="Part fan" />
        <Fan angle={angle * 0.9 + 30} on={speed} label="Aux fan" />
        <Fan angle={angle * 1.1 + 60} on={speed} label="Case fan" />
      </div>
      <PillRow top={1230}>
        <Pill delay={sw + 26} strong>20 % speed</Pill>
        <Pill delay={sw + 32}>All fans off</Pill>
        <Pill delay={sw + 38}>Whisper quiet</Pill>
      </PillRow>
      <Voice id="s4-sleep" captions={cap4 as Caption[]} capTop={1440} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5 AI designer

export const AiEN: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = enFrames("s5-ai");
  const prompt = "Add a hook on the front";
  const t0 = Math.round(n * 0.1), t1 = Math.round(n * 0.3), send = Math.round(n * 0.34), built = Math.round(n * 0.7);
  const typed = prompt.slice(0, Math.round(interpolate(f, [t0, t1], [0, prompt.length], cl)));
  const press = interpolate(f, [send, send + 3, send + 8], [1, 0.88, 1], cl);
  const grow = interpolate(f, [send + 8, built], [0, 1], { ...cl, easing: Easing.bezier(0.5, 0, 0.3, 1) });
  const done = spring({ frame: f - built, fps, config: { damping: 12 } });
  const sway = Math.sin(f / 35) * 10;
  // hook path (side view from the front-left), drawn out of the plate
  const hook = "M 520 980 L 520 1040 L 600 1040 Q 640 1040 640 1080 L 640 1150 Q 640 1230 580 1230 Q 520 1230 520 1170";
  return (
    <AbsoluteFill>
      <Backdrop />
      {f < built ? <Headline text="Just say what you want." accent={["want."]} size={96} /> : <Headline text="The AI builds it on." accent={["AI"]} size={104} />}
      {/* chat input */}
      <Card y={440} h={150} delay={2}>
        <div style={{ display: "flex", alignItems: "center", height: "100%", padding: "0 30px 0 44px", gap: 20 }}>
          <span style={{ fontSize: 40, color: C.accent }}>✦</span>
          <span style={{ fontSize: 44, fontWeight: 600, flex: 1, color: typed ? C.text : C.dim }}>
            {typed || "Describe a change…"}
            <span style={{ opacity: f < send && Math.floor(f / 8) % 2 ? 1 : 0, color: C.accent }}>|</span>
          </span>
          <span style={{ padding: "22px 36px", borderRadius: 26, fontSize: 36, fontWeight: 800, color: "#fff", background: `linear-gradient(180deg, ${C.accent}, #b85e40)`, scale: String(press), boxShadow: `0 10px 30px ${C.accent}77` }}>Build</span>
        </div>
      </Card>
      {/* part: isometric wall plate, slowly turning */}
      <div style={{ position: "absolute", inset: 0, perspective: 1800 }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, rotate: `y ${sway}deg`, transformOrigin: "540px 1080px" }}>
          <defs>
            <linearGradient id="face" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#e58b68" />
              <stop offset="1" stopColor="#a8532f" />
            </linearGradient>
            <linearGradient id="hookg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={C.accentLight} />
              <stop offset="1" stopColor={C.accent} />
            </linearGradient>
          </defs>
          {/* shadow */}
          <ellipse cx={540} cy={1340} rx={330} ry={34} fill="rgba(0,0,0,0.45)" />
          {/* plate: side, top, front */}
          <path d="M 300 760 L 330 740 L 330 1290 L 300 1310 Z" fill="#7d3d24" />
          <path d="M 300 760 L 330 740 L 790 740 L 760 760 Z" fill="#f0a283" />
          <path d="M 300 760 L 760 760 L 760 1310 L 300 1310 Z" fill="url(#face)" />
          {/* hook grows out */}
          <path d={hook} fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth={52} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={900} strokeDashoffset={900 * (1 - grow)} transform="translate(8 14)" />
          <path d={hook} fill="none" stroke="url(#hookg)" strokeWidth={48} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={900} strokeDashoffset={900 * (1 - grow)} style={{ filter: `drop-shadow(0 0 ${20 * grow}px ${C.accent})` }} />
        </svg>
      </div>
      {/* sparkles while building */}
      {f > send && f < built + 10 &&
        Array.from({ length: 10 }, (_, i) => {
          const t = ((f - send) * 2 + i * 9) % 40;
          return <div key={i} style={{ position: "absolute", left: 520 + Math.cos(i * 1.7) * (30 + t * 3), top: 1080 + Math.sin(i * 2.3) * (30 + t * 3), width: 10, height: 10, borderRadius: 5, background: C.accentLight, opacity: 1 - t / 40, boxShadow: `0 0 14px ${C.accent}` }} />;
        })}
      {/* scan line while building */}
      {f > send && f < built && <div style={{ position: "absolute", left: 260, width: 560, top: 740 + ((f - send) * 14) % 600, height: 4, background: `linear-gradient(90deg, transparent, ${C.accentLight}, transparent)`, opacity: 0.8 }} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", opacity: f > send && f < built ? 1 : 0 }}>
        <Pill delay={send + 2} size={40}>✦ AI is building{".".repeat(1 + (Math.floor(f / 6) % 3))}</Pill>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1390, textAlign: "center", opacity: done }}>
        <Pill delay={built} strong>✓ Fused to the part · ready to slice</Pill>
      </div>
      <Voice id="s5-ai" captions={cap5 as Caption[]} capTop={1520} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6 Stats

export const StatsEN: React.FC = () => {
  const f = useCurrentFrame();
  const bars = [3.2, 5.1, 2.4, 6.8, 4.4, 7.6, 5.9];
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  const scan = (f * 9) % 260;
  return (
    <AbsoluteFill>
      <Backdrop />
      <Headline text="Stats, costs & AI watchdog" accent={["AI", "watchdog"]} size={92} />
      <Card y={470} h={380} delay={2}>
        <div style={{ padding: "36px 44px" }}>
          <Label>Print hours this week</Label>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 34, height: 240, marginTop: 30 }}>
            {bars.map((b, i) => {
              const h = interpolate(f, [8 + i * 4, 34 + i * 4], [0, b * 28], { ...cl, easing: out });
              return (
                <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                  <div style={{ width: "100%", height: h, borderRadius: 14, background: `linear-gradient(180deg, ${C.accentLight}, #b85e40)`, boxShadow: i === 5 ? `0 0 30px ${C.accent}` : "none" }} />
                  <span style={{ fontSize: 26, color: C.dim, fontWeight: 700 }}>{days[i]}</span>
                </div>
              );
            })}
          </div>
        </div>
      </Card>
      <Card y={880} w={445} h={240} delay={10}>
        <div style={{ padding: 36 }}>
          <Label>Success rate</Label>
          <div style={{ fontSize: 96, fontWeight: 800, marginTop: 10 }}>{count(f, 0, 94, 14, 50)}%</div>
        </div>
      </Card>
      <Card x={555} y={880} w={445} h={240} delay={16}>
        <div style={{ padding: 36 }}>
          <Label>Power this month</Label>
          <div style={{ fontSize: 96, fontWeight: 800, marginTop: 10 }}>
            €{(interpolate(f, [20, 56], [0, 1.84], { ...cl, easing: out })).toFixed(2)}
          </div>
        </div>
      </Card>
      <Card y={1150} h={230} delay={24}>
        <div style={{ display: "flex", alignItems: "center", height: "100%", padding: "0 44px", gap: 36 }}>
          <div style={{ position: "relative", width: 260, height: 160, borderRadius: 22, background: "linear-gradient(160deg,#2a2a2a,#151515)", overflow: "hidden", border: "1.5px solid rgba(255,255,255,0.12)" }}>
            <div style={{ position: "absolute", left: 70, top: 70, width: 120, height: 60, borderRadius: 10, background: "#8c4a32" }} />
            <div style={{ position: "absolute", left: scan, top: 0, width: 6, height: "100%", background: "linear-gradient(180deg, transparent, #4caf7a, transparent)", boxShadow: "0 0 20px #4caf7a" }} />
          </div>
          <div>
            <Label>AI watchdog</Label>
            <div style={{ fontSize: 50, fontWeight: 800, marginTop: 8, color: "#7ee0a8" }}>✓ Print looks good</div>
            <div style={{ fontSize: 28, color: C.dim, marginTop: 6 }}>Pauses on spaghetti · runs locally</div>
          </div>
        </div>
      </Card>
      <Voice id="s6-stats" captions={cap6 as Caption[]} capTop={1440} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7 End

export const EndEN: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = spring({ frame: f - 4, fps, config: { damping: 10, mass: 0.7 } });
  const glow = 0.5 + 0.5 * Math.sin(f / 10);
  return (
    <AbsoluteFill>
      <Backdrop />
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center" }}>
        <Img src={staticFile("logo.png")} style={{ width: 300, height: 300, borderRadius: 70, scale: String(logo), rotate: `${(1 - logo) * -20}deg`, boxShadow: `0 0 ${80 + glow * 60}px ${C.accent}88` }} />
      </div>
      <Headline text="Druckerwacht" size={130} top={740} delay={10} />
      <PillRow top={940}>
        <Pill delay={26} strong>Free</Pill>
        <Pill delay={32}>Open Source</Pill>
      </PillRow>
      <PillRow top={1070}>
        <Pill delay={40} size={38}>Windows</Pill>
        <Pill delay={46} size={38}>Mac</Pill>
        <Pill delay={52} size={38}>Linux</Pill>
      </PillRow>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, textAlign: "center", fontFamily: C.font, fontWeight: 600, fontSize: 40, color: C.dim, opacity: interpolate(f, [55, 70], [0, 1], cl) }}>
        pk1310oo.github.io/druckerwacht
      </div>
      <Voice id="s7-end" captions={cap7 as Caption[]} capTop={1290} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- whole video

export const PromoEN: React.FC = () => {
  const comps = [HookEN, LiveEN, FleetEN, SleepEN, AiEN, StatsEN, EndEN];
  const starts: number[] = [];
  SCENES.reduce((t, s) => (starts.push(t), t + enFrames(s.id) - TRANS), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <TransitionSeries>
        {SCENES.flatMap((s, i) => {
          const Comp = comps[i];
          const seq = (
            <TransitionSeries.Sequence key={s.id} name={s.id} durationInFrames={enFrames(s.id)}>
              <Comp />
            </TransitionSeries.Sequence>
          );
          if (i === SCENES.length - 1) return [seq];
          return [seq, <TransitionSeries.Transition key={s.id + "-t"} presentation={i % 2 ? fade() : slide({ direction: "from-bottom" })} timing={linearTiming({ durationInFrames: TRANS })} />];
        })}
      </TransitionSeries>
      {starts.slice(1).map((t) => (
        <Sequence key={t} from={t - 6} durationInFrames={30} layout="none">
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.5} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
