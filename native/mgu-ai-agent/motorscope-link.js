'use strict';
// MotorScope link (Node 8.7). Read-only access to the head unit's service
// history for the MotorScope diagnosis app over the CAR HOTSPOT – no Pi, no
// Tailscale. The service history is read by the Vehicle Data app through the
// MGU-internal ServiceHistory API (readServiceHistory); this module only
// serves that snapshot. Nothing is written to the vehicle here: MotorScope
// writes entries itself over diagnosis (STEUERN_SERVICEHISTORY_ADD).
//
//   GET  /motorscope/v1/hello                      (no auth) service banner
//   POST /motorscope/v1/pair            {code}     → {token}  (6-digit code shown in the BMW AI Bridge app)
//   GET  /motorscope/v1/service-history (Bearer)   → snapshot of the service history
//   POST /motorscope/v1/service-history/refresh (Bearer) → asks Vehicle Data to read it again
//
// Listens only on the hotspot bridge (wlan_bridge) address, accepts only
// clients from the hotspot subnet and opens exactly one tagged firewall rule
// (table ip filter, chain input) for that address and port.
var http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os'), cp = require('child_process');

var PORT = 18767, IFACE = 'wlan_bridge', TAG = 'mgu-ai-agent:motorscope';
var MAX_TOKENS = 4, FAIL_LIMIT = 5, FAIL_WINDOW_MS = 5 * 60000;

function runNft(args) {
  return cp.execFileSync('nft', args, { timeout: 3000, encoding: 'utf8', maxBuffer: 200000 });
}
function sha(text) { return crypto.createHash('sha256').update(String(text)).digest('hex'); }
function constantEq(a, b) { var x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); }
function ipv4ToInt(ip) { return ip.split('.').reduce(function (n, p) { return n * 256 + Number(p); }, 0); }
function sameSubnet(ip, address, netmask) {
  if (!/^\d+\.\d+\.\d+\.\d+$/.test(ip || '') || !address || !netmask) return false;
  var m = ipv4ToInt(netmask);
  return ((ipv4ToInt(ip) & m) >>> 0) === ((ipv4ToInt(address) & m) >>> 0);
}

// Current IPv4 of the hotspot bridge or null.
function hotspotAddress(interfaces, name) {
  var list = (interfaces || {})[name || IFACE] || [];
  for (var i = 0; i < list.length; i++) {
    var a = list[i];
    if (a && (a.family === 'IPv4' || a.family === 4) && !a.internal) return { address: a.address, netmask: a.netmask };
  }
  return null;
}

// Firewall: remove our own tagged rules, then (if wanted) insert one.
var OWN = /comment "mgu-ai-agent:motorscope".*# handle (\d+)/;
function syncFirewall(nft, want) {
  var tables = nft(['list', 'tables']);
  if (!/^\s*table ip filter\s*$/m.test(tables)) return 'not_present';
  var listed = nft(['-a', 'list', 'chain', 'ip', 'filter', 'input']).split('\n');
  for (var i = 0; i < listed.length; i++) {
    var m = OWN.exec(listed[i]);
    if (m) nft(['delete', 'rule', 'ip', 'filter', 'input', 'handle', m[1]]);
  }
  if (!want) return 'removed';
  nft(['insert', 'rule', 'ip', 'filter', 'input', 'iifname', '"' + IFACE + '"', 'ip', 'daddr', want.address,
    'tcp', 'dport', String(want.port), 'accept', 'comment', '"' + TAG + '"']);
  return 'scoped';
}

function create(opts) {
  opts = opts || {};
  var dataDir = opts.dataDir, nft = opts.nft || runNft, now = opts.now || Date.now;
  var interfaces = opts.interfaces || function () { return os.networkInterfaces(); };
  var vehicleData = opts.vehicleData, requestHistory = opts.requestHistory, log = opts.log || function () {};
  var file = path.join(dataDir, 'motorscope-link.json');
  var store = null, server = null, bound = null, fails = [], firewall = 'unconfigured', lastError = '', timer = null;

  function load() {
    if (store) return store;
    try { store = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { store = null; }
    if (!store || !/^\d{6}$/.test(store.code || '') || !Array.isArray(store.tokens)) store = { code: newCode(), tokens: [], enabled: true };
    if (store.enabled !== false) store.enabled = true;
    save();
    return store;
  }
  function save() {
    try { var tmp = file + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(store), { mode: 384 }); fs.renameSync(tmp, file); } catch (e) { lastError = 'Speichern: ' + e.code; }
  }
  function newCode() { return String(crypto.randomBytes(4).readUInt32BE(0) % 1000000 + 1000000).slice(1); }

  function json(res, status, data) {
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
    res.end(JSON.stringify(data));
  }
  function body(req) {
    return new Promise(function (resolve, reject) {
      var parts = [], n = 0;
      req.on('data', function (b) { n += b.length; if (n > 4096) { reject(new Error('Too large')); req.destroy(); } else parts.push(b); });
      req.on('end', function () { try { resolve(JSON.parse(Buffer.concat(parts).toString('utf8') || '{}')); } catch (e) { reject(new Error('Invalid JSON')); } });
      req.on('error', reject);
    });
  }
  function authorized(req) {
    var raw = String(req.headers.authorization || '').replace(/^Bearer /, '');
    if (!/^[a-f0-9]{64}$/.test(raw)) return false;
    var h = sha(raw), s = load();
    for (var i = 0; i < s.tokens.length; i++) if (constantEq(s.tokens[i].hash, h)) { s.tokens[i].lastUsed = new Date(now()).toISOString(); return true; }
    return false;
  }
  function history() {
    var v = vehicleData() || {};
    var h = v.serviceHistory;
    return { service: 'bmw-ai-mgu-link', at: new Date(now()).toISOString(), appState: v.appState || null, source: v.source || null,
      mileageKm: Number.isInteger(v.mileageKm) ? v.mileageKm : null,
      serviceHistory: h ? { status: h.status || null, readAt: h.readAt || null, sets: Array.isArray(h.sets) ? h.sets.slice(0, 60) : [] } : null };
  }

  function handle(req, res) {
    var remote = String(req.socket.remoteAddress || '').replace(/^::ffff:/, '');
    if (!bound || !sameSubnet(remote, bound.address, bound.netmask)) return json(res, 403, { error: 'Nur aus dem Fahrzeug-Hotspot' });
    var url = String(req.url || '').split('?')[0];
    if (req.method === 'GET' && url === '/motorscope/v1/hello') return json(res, 200, { service: 'bmw-ai-mgu-link', version: 1, pairing: true });
    if (req.method === 'POST' && url === '/motorscope/v1/pair') {
      var t = now();
      fails = fails.filter(function (x) { return t - x < FAIL_WINDOW_MS; });
      if (fails.length >= FAIL_LIMIT) return json(res, 429, { error: 'Zu viele Versuche, 5 Minuten warten' });
      return body(req).then(function (b) {
        var s = load();
        if (typeof b.code !== 'string' || !constantEq(b.code, s.code)) { fails.push(t); return json(res, 401, { error: 'Code falsch' }); }
        var token = crypto.randomBytes(32).toString('hex');
        s.tokens.push({ hash: sha(token), createdAt: new Date(t).toISOString(), name: String(b.name || 'MotorScope').replace(/[^\x20-\x7e]/g, '').slice(0, 40) });
        while (s.tokens.length > MAX_TOKENS) s.tokens.shift();
        save();
        json(res, 200, { token: token });
      }, function (e) { json(res, 400, { error: e.message }); });
    }
    if (!authorized(req)) return json(res, 401, { error: 'Nicht gekoppelt' });
    if (req.method === 'GET' && url === '/motorscope/v1/service-history') return json(res, 200, history());
    if (req.method === 'POST' && url === '/motorscope/v1/service-history/refresh') {
      try { requestHistory(); return json(res, 202, { requested: true }); } catch (e) { return json(res, 500, { error: 'Anfrage nicht abgelegt' }); }
    }
    return json(res, 404, { error: 'Unbekannt' });
  }

  function close(cb) {
    var s = server; server = null; bound = null;
    try { firewall = syncFirewall(nft, null); } catch (e) { firewall = 'error'; lastError = 'Firewall: ' + String(e.message).slice(0, 120); }
    if (s) s.close(function () { if (cb) cb(); }); else if (cb) cb();
  }
  // Follow the hotspot: (re)bind when its address appears or changes.
  function tick() {
    var s = load();
    var want = s.enabled ? hotspotAddress(interfaces()) : null;
    if (bound && want && bound.address === want.address) return;
    if (!want) { if (bound) close(); return; }
    close(function () {
      var srv = http.createServer(handle);
      srv.on('error', function (e) { lastError = 'Port ' + PORT + ': ' + e.code; log('motorscope link: ' + lastError); if (server === srv) close(); });
      srv.listen(PORT, want.address, function () {
        server = srv; bound = { address: want.address, netmask: want.netmask };
        try { firewall = syncFirewall(nft, { address: want.address, port: PORT }); lastError = ''; }
        catch (e) { firewall = 'error'; lastError = 'Firewall: ' + String(e.message).slice(0, 120); }
      });
    });
  }
  return {
    start: function () { load(); tick(); timer = setInterval(tick, 15000); },
    stop: function (cb) { if (timer) clearInterval(timer); timer = null; close(cb); },
    tick: tick,
    newCode: function () { var s = load(); s.code = newCode(); s.tokens = []; save(); },
    setEnabled: function (on) { var s = load(); s.enabled = !!on; save(); tick(); },
    status: function () {
      var s = load();
      return { enabled: s.enabled, listening: !!bound, address: bound ? bound.address + ':' + PORT : null, code: s.code,
        paired: s.tokens.length, firewall: firewall, error: lastError || null };
    },
    handle: handle
  };
}

module.exports = { create: create, hotspotAddress: hotspotAddress, sameSubnet: sameSubnet, syncFirewall: syncFirewall, PORT: PORT };
