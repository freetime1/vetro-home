// Drives a page in headless Chrome with remote keys and takes a screenshot.
//   node dev/keys.mjs out.png [KEY ...]      KEY: Left Right Up Down Enter HoldEnter Back wait
// Environment: URL (default the Home), TZ_AT (an IANA zone, to pick the time of day and so the wallpaper),
// LANG_AT (default en-US), DARK=1, SIZE=WxH (default 1920x1080), FULL=1 (the whole page, for the settings).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const [out, ...keys] = process.argv.slice(2);
const [w, h] = (process.env.SIZE || '1920x1080').split('x').map(Number);
const lang = process.env.LANG_AT || 'en-US';
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'vh-chrome-'));
const chrome = spawn('google-chrome', ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--window-size=${w},${h}`, `--lang=${lang}`,
  '--remote-debugging-port=19222', `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore', env: { ...process.env, LANGUAGE: lang } });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pend = {};
for (let i = 0; i < 40; i++) { try { const l = await (await fetch('http://127.0.0.1:19222/json')).json(); const p = l.find(t => t.type === 'page'); ws = new WebSocket(p.webSocketDebuggerUrl); break; } catch { await sleep(250); } }
await new Promise(r => ws.onopen = r);
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d.result); delete pend[d.id]; } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
await send('Emulation.setLocaleOverride', { locale: lang });
await send('Network.enable');
await send('Network.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (X11; Linux x86_64) Chrome/120 Safari/537.36', acceptLanguage: lang });
if (process.env.TZ_AT) await send('Emulation.setTimezoneOverride', { timezoneId: process.env.TZ_AT });
if (process.env.DARK) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
await send('Page.navigate', { url: process.env.URL || 'http://127.0.0.1:18131/' });
await sleep(3500);
const KC = { Left: 37, Up: 38, Right: 39, Down: 40, Enter: 13, Back: 27 };
for (const k of keys) {
  if (k === 'wait') { await sleep(1500); continue; }
  const name = k === 'HoldEnter' ? 'Enter' : k, code = KC[name], key = name === 'Back' ? 'Escape' : (name === 'Enter' ? 'Enter' : 'Arrow' + name);
  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', windowsVirtualKeyCode: code, key });
  if (k === 'HoldEnter') await sleep(900);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', windowsVirtualKeyCode: code, key });
  await sleep(450);
}
await sleep(800);
let clip;
if (process.env.FULL) {
  const r = await send('Runtime.evaluate', { expression: 'document.documentElement.scrollHeight', returnByValue: true });
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: r.result.value, deviceScaleFactor: 1, mobile: false });
  await sleep(500);
}
const shot = await send('Page.captureScreenshot', { format: 'png', clip });
fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
ws.close(); chrome.kill();
chrome.on("exit", () => { try { fs.rmSync(prof, { recursive: true, force: true }); } catch { /* left for the system */ } });
