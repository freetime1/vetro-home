// Local preview with made-up data: a stand-in Vetro on :18099, Home Assistant on :18123 and Open-Meteo on :18124,
// the Shard's Home on :18131 and its settings page on :18100. Run `python3 dev/make-demo.py` once first.
//   node dev/run.js                 everything made up (what the README's screenshots show)
//   HA_URL=… HA_TOKEN=… node dev/run.js   a real Home Assistant, read only: actions are logged, not sent
process.env.VETRO_HOME_SHARE = __dirname + '/demo/share';
process.env.VETRO_HOME_DRY = process.env.VETRO_HOME_DRY || '1';
process.env.VETRO_HOME_METEO = 'http://127.0.0.1:18124';
process.env.VETRO_HOME_GEO = 'http://127.0.0.1:18124';
const http = require('http'), fs = require('fs'), path = require('path');
const icons = path.join(__dirname, 'demo', 'icons');
if (!fs.existsSync(icons)) { console.error('Run python3 dev/make-demo.py first.'); process.exit(1); }
const send = (res, code, obj, type) => { res.writeHead(code, { 'content-type': type || 'application/json' }); res.end(type ? obj : JSON.stringify(obj)); };

// --- Vetro: inputs, icons and launches
const inputs = { available: true, currentSourceType: 0, items: [
  { sourceType: 0, family: 'tv', port: null, label: 'TV', name: 'TV', connected: true },
  { sourceType: 13, family: 'hdmi', port: 1, label: 'HDMI 1', name: 'Streaming Box', connected: true },
  { sourceType: 14, family: 'hdmi', port: 2, label: 'HDMI 2', name: 'Game Console', connected: true },
  { sourceType: 15, family: 'hdmi', port: 3, label: 'HDMI 3', name: 'HDMI 3', connected: null },
  { sourceType: 16, family: 'hdmi', port: 4, label: 'HDMI 4', name: 'HDMI 4', connected: null } ] };
http.createServer((req, res) => {
  const u = req.url, m = /slug=([a-z0-9_-]+)/.exec(u);
  if (u.startsWith('/plugins/launcher/api/icon') && m && fs.existsSync(path.join(icons, m[1] + '.png'))) return send(res, 200, fs.readFileSync(path.join(icons, m[1] + '.png')), 'image/png');
  if (u === '/inputs' && req.method === 'GET') return send(res, 200, inputs);
  // the inventory says which packages may go; two made-up ones can
  if (u === '/apps' && req.method === 'GET') return send(res, 200, { apps: fs.readFileSync(path.join(__dirname, 'demo/share/vetro-dock-allapps.tsv'), 'utf8').split('\n').filter(Boolean)
    .map(l => l.split('\t')[2]).map(id => ({ appId: id, packageId: id, name: id, show: true, system: false, removable: /games|fitness/.test(id), protected: false })) });
  if (u === '/components/action' && req.method === 'POST') { let b = ''; req.on('data', c => b += c); req.on('end', () => { console.log('[vetro]', u, b); setTimeout(() => send(res, 200, { ok: true, verified: true }), 1500); }); return; }
  if (req.method === 'POST') { let b = ''; req.on('data', c => b += c); req.on('end', () => { console.log('[vetro]', u, b); send(res, 200, { ok: true }); }); return; }
  send(res, 404, {});
}).listen(18099, '127.0.0.1');

// --- Home Assistant, made up
const S = (id, state, attrs) => ({ entity_id: id, state: String(state), attributes: attrs });
const states = [
  S('weather.home', 'partlycloudy', { friendly_name: 'Home forecast', temperature: 14, temperature_unit: '°C' }),
  S('sensor.solar_power', 2140, { friendly_name: 'Solar power', unit_of_measurement: 'W' }),
  S('sensor.house_power', 610, { friendly_name: 'House power', unit_of_measurement: 'W' }),
  S('sensor.home_battery', 76, { friendly_name: 'Home battery', unit_of_measurement: '%' }),
  S('binary_sensor.backup_internet', 'off', { friendly_name: 'Backup internet' }),
  S('sensor.outdoor_temperature', 13.6, { friendly_name: 'Outdoor temperature', unit_of_measurement: '°C' }),
  S('light.floor_lamp', 'on', { friendly_name: 'Floor lamp', brightness: 153, supported_color_modes: ['brightness'] }),
  S('light.reading_light', 'off', { friendly_name: 'Reading light', supported_color_modes: ['brightness'] }),
  S('cover.living_room_blind', 'open', { friendly_name: 'Living room blind', current_position: 70 }),
  S('climate.living_room', 'heat', { friendly_name: 'Living room', temperature: 21, current_temperature: 20.5, target_temp_step: 0.5 }),
  S('scene.movie_night', 'scening', { friendly_name: 'Movie night' })
];
http.createServer((req, res) => {
  const u = req.url.split('?')[0];
  if (u === '/api/config') return send(res, 200, { location_name: 'Demo Home', version: '2026.11.0' });
  if (u === '/api/states') return send(res, 200, states);
  const m = /^\/api\/states\/(.+)$/.exec(u);
  if (m) { const s = states.find(x => x.entity_id === m[1]); return s ? send(res, 200, s) : send(res, 404, {}); }
  if (u.startsWith('/api/services/')) return send(res, 200, []);
  send(res, 404, {});
}).listen(18123, '127.0.0.1');

// --- Open-Meteo, made up: one place, one sky
http.createServer((req, res) => {
  if (req.url.startsWith('/v1/search')) return send(res, 200, { results: [
    { name: 'Lakeview', admin1: 'Demo County', country: 'Nowhere', latitude: 46.1, longitude: 7.6 },
    { name: 'Lakeview Heights', admin1: 'Demo County', country: 'Nowhere', latitude: 46.2, longitude: 7.7 }] });
  if (req.url.startsWith('/v1/forecast')) return send(res, 200, { current: { temperature_2m: /fahrenheit/.test(req.url) ? 57.2 : 14.0, weather_code: 2, is_day: 1 } });
  send(res, 404, {});
}).listen(18124, '127.0.0.1');

// --- the Shard
const cfgFile = path.join(__dirname, 'demo', 'config.json');
const real = process.env.HA_URL && process.env.HA_TOKEN;
fs.writeFileSync(cfgFile, JSON.stringify({
  port: 18131, vetroPort: 18099,
  ha: real ? { url: process.env.HA_URL, token: process.env.HA_TOKEN } : { url: 'http://127.0.0.1:18123', token: 'demo' },
  weather: { source: 'internet', city: 'Lakeview', lat: 46.1, lon: 7.6, unit: 'c' },
  info: real ? [] : [
    { entity: 'sensor.solar_power', label: 'Solar', icon: 'sun' },
    { entity: 'sensor.house_power', label: 'House', icon: 'bolt' },
    { entity: 'sensor.home_battery', label: 'Battery', icon: 'battery' },
    { entity: 'binary_sensor.backup_internet', label: 'Internet', icon: 'wifi', map: { off: 'Fiber', on: 'Backup' } }],
  cards: real ? [] : [{ entity: 'light.floor_lamp' }, { entity: 'light.reading_light' }, { entity: 'cover.living_room_blind' }, { entity: 'climate.living_room' }, { entity: 'scene.movie_night' }],
  rows: { apps: true, inputs: true, ha: process.env.DEMO_CARDS === '1' },
  wallpaper: { set: 'landscape', drift: false, crossfade: false }, darkening: 100
}, null, 2));
const plugin = require('../shard/vetro-home/index.js')({
  id: 'vetro-home', dir: path.join(__dirname, '../shard/vetro-home'),
  config: { get: () => JSON.parse(fs.readFileSync(cfgFile, 'utf8')), set: o => fs.writeFileSync(cfgFile, JSON.stringify(o, null, 2)) },
  execute: cmd => { console.log('[exec]', cmd); return Promise.resolve({ exit_code: 0 }); }
});
plugin.start();
// the settings page, as Vetro shows it: /plugins/vetro-home/api/<sub>
http.createServer((req, res) => {
  const m = /^\/plugins\/vetro-home\/api\/([a-z]+)/.exec(req.url.split('?')[0]);
  if (!m || !plugin.route(req, res, m[1])) { res.writeHead(404); res.end('no'); }
}).listen(18100, '127.0.0.1');
console.log('Home http://127.0.0.1:18131/  settings http://127.0.0.1:18100/plugins/vetro-home/api/ui');
