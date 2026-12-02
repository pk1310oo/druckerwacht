/**
 * Druckerwacht – Werbevideo 9:16 (TikTok, Reels, Shorts) mit KI-Sprecher und Wort-Untertiteln.
 * Szenenlängen folgen dem Sprechertext (public/voice/meta.json, erzeugt von scripts/gen-voice.mjs).
 */
import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import type { Caption } from "@remotion/captions";
import { AbsoluteFill, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import meta from "../public/voice/meta.json";
import cap1 from "../public/voice/s1-hook.json";
import cap2 from "../public/voice/s2-live.json";
import cap3 from "../public/voice/s3-fleet.json";
import cap4 from "../public/voice/s4-sleep.json";
import cap5 from "../public/voice/s5-ai.json";
import cap6 from "../public/voice/s6-stats.json";
import cap7 from "../public/voice/s7-end.json";
import speed from "../public/shots/speed.json";
import ai from "../public/shots/ai.json";
import { AppShot, Backdrop, C, Captions, Cursor, Headline, Pill, PillRow, type View } from "./ui";

export const FPS = 30;
const VOICE_START = 8; // Frames nach Szenenbeginn (nach der Überblendung)
const PAD = 0.5; // Sekunden Luft nach dem Satz
const TRANS = 12;
const WITH_MUSIC = false;
const secs = Object.fromEntries((meta as { id: string; seconds: number }[]).map((m) => [m.id, m.seconds]));
export const sceneFrames = (id: string, extra = 0) => Math.round((secs[id] + PAD + extra) * FPS) + VOICE_START;

const SCENES = [
  { id: "s1-hook", extra: 0 },
  { id: "s2-live", extra: 0 },
  { id: "s3-fleet", extra: 0 },
  { id: "s4-sleep", extra: 0.3 },
  { id: "s5-ai", extra: 1.6 },
  { id: "s6-stats", extra: 0 },
  { id: "s7-end", extra: 1.5 },
];
export const totalFrames = () => SCENES.reduce((a, s) => a + sceneFrames(s.id, s.extra), 0) - TRANS * (SCENES.length - 1);

const Voice: React.FC<{ id: string; captions: Caption[]; capTop?: number }> = ({ id, captions, capTop }) => (
  <>
    <Sequence from={VOICE_START} layout="none">
      <Audio src={staticFile(`voice/${id}.mp3`)} />
    </Sequence>
    <Captions captions={captions} offset={VOICE_START} top={capTop} />
  </>
);

// ---------------------------------------------------------------- Szenen

/** 1 – Aufhänger */
export const HookScene: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tilt = spring({ frame: f - 6, fps, config: { damping: 20 } });
  return (
    <AbsoluteFill>
      <Backdrop />
      <Headline text="Dein 3D-Drucker kann mehr." accent={["mehr"]} size={110} top={230} />
      <div style={{ position: "absolute", left: 80, top: 590, width: 920, height: 720, perspective: 1600 }}>
        <div style={{ width: "100%", height: "100%", rotate: `x ${(1 - tilt) * 35 + 8}deg`, opacity: tilt, borderRadius: 34, overflow: "hidden", border: "1.5px solid rgba(255,255,255,0.12)", boxShadow: `0 60px 140px rgba(0,0,0,0.7), 0 0 120px ${C.accent}33` }}>
          <Img src={staticFile("shots/dash.png")} style={{ width: 920, translate: `0px ${-60 - f * 0.6}px` }} />
        </div>
      </div>
      <Voice id="s1-hook" captions={cap1 as Caption[]} />
    </AbsoluteFill>
  );
};

/** 2 – Live-Überwachung */
export const LiveScene: React.FC = () => {
  const n = sceneFrames("s2-live");
  const views: { at: number; view: View }[] = [
    { at: 0, view: { cx: 900, cy: 900, w: 1800 } },
    { at: n * 0.3, view: { cx: 780, cy: 620, w: 1150 } },
    { at: n * 0.62, view: { cx: 780, cy: 620, w: 1150 } },
    { at: n * 0.95, view: { cx: 900, cy: 1560, w: 1500 } },
  ];
  return (
    <AbsoluteFill>
      <Backdrop />
      <Headline text="Jeder Druck. Live." accent={["Live."]} />
      <AppShot src="shots/dash.png" keys={views} top={470} height={860} />
      <Voice id="s2-live" captions={cap2 as Caption[]} />
    </AbsoluteFill>
  );
};

/** 3 – Mehrere Drucker */
export const FleetScene: React.FC = () => {
  const n = sceneFrames("s3-fleet");
  return (
    <AbsoluteFill>
      <Backdrop />
      <Headline text="Alle Drucker. Eine App." accent={["Eine", "App."]} />
      <AppShot
        src="shots/fleet.png"
        top={560}
        height={720}
        keys={[
          { at: 0, view: { cx: 900, cy: 760, w: 1800 } },
          { at: n * 0.45, view: { cx: 720, cy: 330, w: 1150 } },
          { at: n, view: { cx: 720, cy: 330, w: 1050 } },
        ]}
      />
      <PillRow top={430}>
        {["Creality", "Klipper", "OctoPrint", "Prusa"].map((t, i) => (
          <Pill key={t} delay={Math.round(n * 0.35) + i * 7} size={36}>
            {t}
          </Pill>
        ))}
      </PillRow>
      <Voice id="s3-fleet" captions={cap3 as Caption[]} />
    </AbsoluteFill>
  );
};

/** 4 – Tiefschlaf */
export const SleepScene: React.FC = () => {
  const f = useCurrentFrame();
  const n = sceneFrames("s4-sleep", 0.3);
  // Karte 454 × 143 CSS-Pixel → auf 920 px Breite
  const s = 920 / speed.card.w;
  const h = speed.card.h * s;
  const top = 700;
  const click = Math.round(n * 0.33);
  const tx = 80 + speed.deep.x * s;
  const ty = top + speed.deep.y * s;
  const flash = interpolate(f, [click, click + 4, click + 16], [0, 0.6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dim = interpolate(f, [click + 6, click + 30], [0, 0.55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Backdrop hue={f > click ? "#6d4fe0" : C.accent} />
      <AbsoluteFill style={{ backgroundColor: `rgba(5,5,20,${dim})` }} />
      <Headline text="Nachts: Tiefschlaf-Modus" accent={["Tiefschlaf-Modus"]} />
      <div style={{ position: "absolute", left: 80, top, width: 920, borderRadius: 26, overflow: "hidden", border: "1.5px solid rgba(255,255,255,0.12)", boxShadow: `0 40px 120px rgba(0,0,0,0.6)` }}>
        <Img src={staticFile(f < click + 2 ? "shots/speed-normal.png" : "shots/speed-deep.png")} style={{ width: 920 }} />
        <AbsoluteFill style={{ backgroundColor: `rgba(255,255,255,${flash})` }} />
      </div>
      <Cursor
        path={[
          { at: 0, x: 860, y: top + h + 180 },
          { at: click - 4, x: tx, y: ty },
          { at: n, x: tx + 40, y: ty + 120 },
        ]}
        clicks={[click]}
      />
      <PillRow top={top + h + 120}>
        <Pill delay={click + 10} strong>20 % Tempo</Pill>
        <Pill delay={click + 17}>Lüfter aus</Pill>
        <Pill delay={click + 24}>Flüsterleise</Pill>
      </PillRow>
      <Voice id="s4-sleep" captions={cap4 as Caption[]} capTop={1480} />
    </AbsoluteFill>
  );
};

/** 5 – KI-Designer */
export const AiScene: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = sceneFrames("s5-ai", 1.6);
  const prompt = "Haken zum Aufhängen vorne dran";
  const typeStart = Math.round(n * 0.12);
  const typeEnd = Math.round(n * 0.34);
  const clickAt = Math.round(n * 0.4);
  const runEnd = Math.round(n * 0.55);
  const typed = prompt.slice(0, Math.max(0, Math.round(interpolate(f, [typeStart, typeEnd], [0, prompt.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))));
  // Ansicht im Bildschirmfoto (2× Pixel) und Bildschirmposition des „Bauen“-Knopfs
  const view: View = { cx: 1150, cy: 1580, w: 2050 };
  const W = 920, H = 800, top = 640;
  const sc = W / view.w;
  const toScreen = (x: number, y: number) => ({ x: 80 + W / 2 + (x * 2 - view.cx) * sc, y: top + H / 2 + (y * 2 - view.cy) * sc });
  const btn = toScreen(ai.send.x, ai.send.y);
  const turnIdx = Math.min(39, Math.max(0, Math.floor(interpolate(f, [runEnd, n - 10], [0, 39], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))));
  const src = f < clickAt ? "shots/ai-1-typed.png" : f < runEnd ? "shots/ai-2-running.png" : `shots/ai-3-turn-${String(turnIdx).padStart(2, "0")}.png`;
  const bubble = spring({ frame: f - typeStart + 6, fps, config: { damping: 14 } });
  const done = spring({ frame: f - runEnd - 8, fps, config: { damping: 12 } });
  return (
    <AbsoluteFill>
      <Backdrop />
      {f < runEnd ? <Headline text="Sag einfach, was du willst." accent={["willst."]} size={84} /> : <Headline text="Die KI baut es dran." accent={["KI"]} size={96} />}
      <AppShot src={src} keys={[{ at: 0, view }]} top={top} height={H} />
      {/* Sprechblase mit dem Wunsch */}
      <div style={{ position: "absolute", left: 110, right: 110, top: 470, opacity: f < runEnd + 6 ? bubble : 0, scale: String(0.8 + 0.2 * bubble) }}>
        <div style={{ padding: "26px 34px", borderRadius: 30, background: "rgba(255,255,255,0.96)", color: "#1a1a1a", fontFamily: C.font, fontWeight: 700, fontSize: 46, boxShadow: `0 20px 60px rgba(0,0,0,0.5)` }}>
          „{typed}
          <span style={{ opacity: Math.floor(f / 8) % 2 ? 1 : 0, color: C.accent }}>|</span>“
        </div>
      </div>
      {f >= clickAt && f < runEnd && (
        <div style={{ position: "absolute", left: 80, width: 920, top, height: H, borderRadius: 34, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: `rgba(10,10,10,${interpolate(f, [clickAt, clickAt + 8], [0, 0.45], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})` }}>
          <Pill delay={clickAt + 2} strong size={52}>
            ✦ KI baut{".".repeat(1 + (Math.floor(f / 6) % 3))}
          </Pill>
        </div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 500, textAlign: "center", opacity: done }}>
        <Pill delay={runEnd + 8} strong>✓ Fest verbunden – bereit zum Slicen</Pill>
      </div>
      <Cursor path={[{ at: 0, x: 900, y: 1500 }, { at: typeEnd, x: btn.x + 120, y: btn.y + 160 }, { at: clickAt - 3, x: btn.x, y: btn.y }, { at: runEnd, x: btn.x + 60, y: btn.y + 260 }]} clicks={[clickAt]} />
      <Voice id="s5-ai" captions={cap5 as Caption[]} capTop={1500} />
    </AbsoluteFill>
  );
};

/** 6 – Verlauf, Statistik, Wartung */
export const StatsScene: React.FC = () => {
  const n = sceneFrames("s6-stats");
  return (
    <AbsoluteFill>
      <Backdrop />
      <Headline text="Statistik, Kosten & KI-Wächter" accent={["KI-Wächter"]} size={84} />
      <AppShot
        src="shots/history.png"
        top={520}
        height={820}
        keys={[
          { at: 0, view: { cx: 900, cy: 520, w: 1700 } },
          { at: n * 0.5, view: { cx: 900, cy: 1300, w: 1600 } },
          { at: n, view: { cx: 900, cy: 2250, w: 1700 } },
        ]}
      />
      <Voice id="s6-stats" captions={cap6 as Caption[]} />
    </AbsoluteFill>
  );
};

/** 7 – Abschluss */
export const EndScene: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = spring({ frame: f - 4, fps, config: { damping: 10, mass: 0.7 } });
  const glow = 0.5 + 0.5 * Math.sin(f / 10);
  return (
    <AbsoluteFill>
      <Backdrop />
      <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", justifyContent: "center" }}>
        <Img src={staticFile("logo.png")} style={{ width: 300, height: 300, borderRadius: 70, scale: String(logo), rotate: `${(1 - logo) * -20}deg`, boxShadow: `0 0 ${80 + glow * 60}px ${C.accent}88` }} />
      </div>
      <Headline text="Druckerwacht" size={130} top={760} delay={10} />
      <PillRow top={960}>
        <Pill delay={30} strong>Kostenlos</Pill>
        <Pill delay={36}>Open Source</Pill>
      </PillRow>
      <PillRow top={1090}>
        <Pill delay={44} size={38}>Windows</Pill>
        <Pill delay={50} size={38}>Mac</Pill>
        <Pill delay={56} size={38}>Linux</Pill>
      </PillRow>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, textAlign: "center", fontFamily: C.font, fontWeight: 600, fontSize: 40, color: C.dim, opacity: interpolate(f, [60, 75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
        pk1310oo.github.io/druckerwacht
      </div>
      <Voice id="s7-end" captions={cap7 as Caption[]} capTop={1300} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- Gesamtvideo

const Whoosh: React.FC = () => <Audio src={staticFile("sfx/whoosh.wav")} volume={0.55} />;

export const Promo: React.FC = () => {
  const total = totalFrames();
  const comps = [HookScene, LiveScene, FleetScene, SleepScene, AiScene, StatsScene, EndScene];
  // Zeitpunkte der Übergänge für die Whoosh-Geräusche
  const starts: number[] = [];
  SCENES.reduce((t, s) => (starts.push(t), t + sceneFrames(s.id, s.extra) - TRANS), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <TransitionSeries>
        {SCENES.flatMap((s, i) => {
          const Comp = comps[i];
          const seq = (
            <TransitionSeries.Sequence key={s.id} name={s.id} durationInFrames={sceneFrames(s.id, s.extra)}>
              <Comp />
            </TransitionSeries.Sequence>
          );
          if (i === SCENES.length - 1) return [seq];
          return [
            seq,
            <TransitionSeries.Transition
              key={s.id + "-t"}
              presentation={i % 2 ? fade() : slide({ direction: "from-bottom" })}
              timing={linearTiming({ durationInFrames: TRANS })}
            />,
          ];
        })}
      </TransitionSeries>
      {starts.slice(1).map((t) => (
        <Sequence key={t} from={t - 6} durationInFrames={30} layout="none">
          <Whoosh />
        </Sequence>
      ))}
      {/* Hintergrundmusik: aus – die Musik kommt beim Hochladen (TikTok/CapCut) selbst dazu.
          Zum Einschalten WITH_MUSIC auf true setzen (Datei public/music.wav, scripts/make-music.py). */}
      {WITH_MUSIC && (
        <Audio
          src={staticFile("music.wav")}
          volume={(fr) => interpolate(fr, [0, 15, total - 45, total], [0, 0.16, 0.16, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
      )}
    </AbsoluteFill>
  );
};
