// Erzeugt den Sprechertext je Szene mit ElevenLabs (inkl. Zeitmarken je Wort für die Untertitel).
// Aufruf: ELEVENLABS_API_KEY=... node scripts/gen-voice.mjs scripts/script.de.json public/voice
import fs from "fs";
const [, , scriptPath, outDir, voiceOverride] = process.argv;
const cfg = JSON.parse(fs.readFileSync(scriptPath, "utf8"));
const voice = voiceOverride || cfg.voice;
fs.mkdirSync(outDir, { recursive: true });
const meta = [];
for (const s of cfg.scenes) {
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}/with-timestamps?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY ?? "", "Content-Type": "application/json" },
    body: JSON.stringify(
      (cfg.model ?? "eleven_multilingual_v2") === "eleven_v3"
        ? { text: s.text, model_id: "eleven_v3", voice_settings: { stability: 0.5 } }
        : { text: s.text, model_id: cfg.model ?? "eleven_multilingual_v2", voice_settings: { stability: 0.42, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true } },
    ),
  });
  if (!r.ok) throw new Error(`${s.id}: ${r.status} ${await r.text()}`);
  const d = await r.json();
  fs.writeFileSync(`${outDir}/${s.id}.mp3`, Buffer.from(d.audio_base64, "base64"));
  // Zeichen → Wörter im Caption-Format von @remotion/captions
  const a = d.alignment;
  const words = [];
  let cur = null;
  a.characters.forEach((ch, i) => {
    if (/\s/.test(ch)) { if (cur) { words.push(cur); cur = null; } return; }
    if (!cur) cur = { text: "", startMs: a.character_start_times_seconds[i] * 1000, endMs: 0 };
    cur.text += ch;
    cur.endMs = a.character_end_times_seconds[i] * 1000;
  });
  if (cur) words.push(cur);
  const captions = words.map((w, i) => ({ text: (i ? " " : "") + w.text, startMs: Math.round(w.startMs), endMs: Math.round(w.endMs), timestampMs: Math.round((w.startMs + w.endMs) / 2), confidence: 1 }));
  fs.writeFileSync(`${outDir}/${s.id}.json`, JSON.stringify(captions, null, 1));
  const dur = a.character_end_times_seconds.at(-1);
  meta.push({ id: s.id, seconds: dur });
  console.log(s.id, dur.toFixed(2), "s");
}
fs.writeFileSync(`${outDir}/meta.json`, JSON.stringify(meta, null, 1));
