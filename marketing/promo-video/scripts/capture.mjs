// Hochauflösende Standbilder der App für das Werbevideo (Vorschau-Modus von Druckerwacht).
// Voraussetzung: `npx vite --port 1420` im App-Ordner läuft.
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
const OUT = process.argv[2];
const only = process.argv[3];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
async function page(url, w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  await p.goto('http://localhost:1420/?' + url + '&lang=de');
  await p.waitForTimeout(3000);
  await p.mouse.move(w - 2, h - 2);
  return p;
}
const shot = (p, name, opts = {}) => p.screenshot({ path: OUT + '/' + name + '.png', ...opts });
const nav = async (p, n) => { await p.getByRole('button', { name: n, exact: true }).first().click(); await p.mouse.move(2, 2000); await p.waitForTimeout(1500); };
const run = (n) => !only || only === n;

if (run('dash')) {
  const p = await page('preview=printing', 900, 1500);
  await shot(p, 'dash');
  // Tempo-Karte: normal und Tiefschlaf
  const card = p.locator('.speed-ctl');
  await card.screenshot({ path: OUT + '/speed-normal.png' });
  const r = await p.getByRole('radio', { name: /Tiefschlaf/ }).boundingBox();
  const c = await card.boundingBox();

  await p.getByRole('radio', { name: /Tiefschlaf/ }).click(); await p.mouse.move(2, 2000);
  await p.evaluate(async () => { const { getState, setState } = await import('/src/lib/store.ts'); setState({ status: { ...getState().status, speedPct: 20, fanPct: 0, speedMmS: 36 } }); });
  await p.waitForTimeout(800);
  await card.screenshot({ path: OUT + '/speed-deep.png' });
  const fs = await import('fs');
  fs.writeFileSync(OUT + '/speed.json', JSON.stringify({ deep: { x: r.x - c.x + r.width / 2, y: r.y - c.y + r.height / 2 }, card: { w: c.width, h: c.height } }));
  await p.context().close();
}
if (run('fleet')) {
  const p = await page('preview=printing&fleet', 900, 1500);
  await shot(p, 'fleet');
  await p.context().close();
}
if (run('history')) {
  const p = await page('preview=history', 900, 1500);
  await nav(p, 'Verlauf');
  await shot(p, 'history', { fullPage: true });
  await p.context().close();
}
if (run('ai')) {
  const W = 1500, H = 1250;
  const p = await page('preview=idle', W, H);
  await nav(p, 'Slicer');
  await p.waitForFunction(() => !!window.__dwPlate, null, { timeout: 15000 });
  await p.evaluate(async () => { const { saveSettings } = await import('/src/lib/api.ts'); const { getState } = await import('/src/lib/store.ts'); await saveSettings({ ...getState().settings, aiKey: 'sk-ant-demo' }); });
  // Wandhalter-Platte 60 × 6 × 45 mm
  await p.evaluate(async () => { const pl = window.__dwPlate; await pl.addShape('box', 'part'); pl.setScale([3, 0.3, 2.25]); pl.setTool('select'); pl.models[0].name = 'Wandhalter'; pl.emit(); });
  await p.addStyleTag({ content: '.object-panel, .orca-missing, .ai-examples, .hint-chip { display: none !important; }' });
  await p.waitForTimeout(600);
  const info = await p.evaluate(() => { const x = window.__dwPlate.aiPart(); x.geometry.computeBoundingBox(); const b = x.geometry.boundingBox; return { min: b.min.toArray(), max: b.max.toArray() }; });
  const [x0, y0, z0] = info.min, [x1, y1, z1] = info.max; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  // Kamera schräg von vorn-links, Blick leicht von oben
  const cam = (a, r = 135, h = 58) => p.evaluate(({ cx, cy, a, r, h }) => { const pl = window.__dwPlate; pl.camera.position.set(cx + r * Math.cos(a), cy + r * Math.sin(a), h); pl.orbit.target.set(cx, cy - 8, 20); pl.orbit.update(); pl.gizmo.getHelper().visible = false; pl.invalidate(); }, { cx, cy, a, r, h });
  const A0 = -2.35;
  await cam(A0); await p.waitForTimeout(900);
  await shot(p, 'ai-0-empty');
  await p.locator('textarea.ai-input').fill('Haken zum Aufhängen vorne dran');
  await p.mouse.move(2, 2000); await p.waitForTimeout(300);
  await shot(p, 'ai-1-typed');
  const fs = await import('fs');
  const bb = await p.getByRole('button', { name: 'Bauen', exact: true }).boundingBox();
  const ta = await p.locator('textarea.ai-input').boundingBox();
  const cv = await p.locator('.slicer-canvas').boundingBox();
  fs.writeFileSync(OUT + '/ai.json', JSON.stringify({ send: { x: bb.x + bb.width / 2, y: bb.y + bb.height / 2 }, input: { x: ta.x, y: ta.y, w: ta.width, h: ta.height }, canvas: cv, view: { w: W, h: H } }));
  // J-Haken an der Vorderseite (−Y): Steg nach vorn, nach unten, Bogen nach vorn-oben
  const f = y0;
  const pts = [[cx, f + 1.5, 32], [cx, f - 12, 32], [cx, f - 12, 20]];
  for (let i = 1; i <= 18; i++) { const t = -(i / 18) * Math.PI; pts.push([cx, f - 19 + 7 * Math.cos(t), 20 + 7 * Math.sin(t)]); }
  pts.push([cx, f - 26, 25]);
  const good = [{ op: 'add', shape: { type: 'tube', radius: 3, points: pts.map((q) => q.map((v) => Math.round(v * 100) / 100)) } }];
  const turns = [
    [{ name: 'probe_surface', input: { rays: [{ origin: [cx, f - 50, 32], direction: [0, 1, 0] }] } }],
    [{ name: 'try_design', input: { operations: good } }],
    [{ name: 'apply_design', input: { operations: good, summary: 'J-Haken (Ø 6 mm) vorne angebaut – fest mit der Platte verbunden, bereit zum Slicen.' } }],
  ];
  let n = 0; let hold = null;
  await p.route('https://api.anthropic.com/**', async (route) => {
    const blocks = turns[n++] ?? [];
    if (n === 2) await new Promise((r) => (hold = r));
    const ev = []; const send = (type, data) => ev.push('event: ' + type + '\ndata: ' + JSON.stringify({ type, ...data }) + '\n\n');
    send('message_start', { message: { id: 'm' + n, type: 'message', role: 'assistant', model: 'claude-opus-5-5', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 2000, output_tokens: 1 } } });
    blocks.forEach((b, i) => { send('content_block_start', { index: i, content_block: { type: 'tool_use', id: 't' + n + i, name: b.name, input: {} } }); send('content_block_delta', { index: i, delta: { type: 'input_json_delta', partial_json: JSON.stringify(b.input) } }); send('content_block_stop', { index: i }); });
    send('message_delta', { delta: { stop_reason: 'tool_use', stop_sequence: null }, usage: { output_tokens: 300 } }); send('message_stop', {});
    await route.fulfill({ status: 200, headers: { 'content-type': 'text/event-stream', 'access-control-allow-origin': '*' }, body: ev.join('') });
  });
  await p.getByRole('button', { name: 'Bauen', exact: true }).click(); await p.mouse.move(2, 2000);
  await p.waitForTimeout(1500);
  await shot(p, 'ai-2-running');
  hold?.();
  await p.waitForSelector('.ai-result', { timeout: 30000 });
  await p.evaluate(() => { const pl = window.__dwPlate; pl.setTool('select'); pl.gizmo.getHelper().visible = false; });
  await p.waitForTimeout(600);
  for (let i = 0; i < 40; i++) { await cam(A0 + (i / 40) * 1.5, 135 - i * 0.6, 58 - i * 0.2); await p.waitForTimeout(120); await shot(p, 'ai-3-turn-' + String(i).padStart(2, '0')); }
  await p.context().close();
}
await browser.close();
