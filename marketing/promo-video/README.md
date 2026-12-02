# Druckerwacht – Werbevideo

Hochkant-Video (1080 × 1920, TikTok/Reels/Shorts) mit KI-Sprecher (ElevenLabs), Wort-für-Wort-Untertiteln,
animierten App-Ansichten und selbst erzeugter, lizenzfreier Musik. Gebaut mit [Remotion](https://remotion.dev).

## Neu erzeugen

```bash
npm i
# 1. App-Vorschau starten (im Hauptordner): npx vite --port 1420
node scripts/capture.mjs public/shots          # Bildschirmfotos der App
ELEVENLABS_API_KEY=… node scripts/gen-voice.mjs scripts/script.de.json public/voice
python3 scripts/make-music.py public           # Musik + Soundeffekte
npx remotion studio                            # Vorschau
npx remotion render Promo out/druckerwacht-promo.mp4
```

Text ändern: `scripts/script.de.json` bearbeiten und den Sprecher neu erzeugen – die Szenen passen ihre Länge automatisch an.
