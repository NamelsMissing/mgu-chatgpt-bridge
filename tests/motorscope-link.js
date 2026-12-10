'use strict';
// MotorScope link of the companion agent: hotspot-only, pairing code, read-only history.
const assert = require('assert');
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const L = require('../native/mgu-ai-agent/motorscope-link.js');

(async () => {
  assert.deepStrictEqual(L.hotspotAddress({ wlan_bridge: [{ family: 'IPv6', address: 'fe80::1' }, { family: 'IPv4', address: '127.0.0.1', netmask: '255.255.255.0', internal: false }] }), { address: '127.0.0.1', netmask: '255.255.255.0' });
  assert.strictEqual(L.hotspotAddress({ eth0: [{ family: 'IPv4', address: '10.0.0.2' }] }), null, 'only the hotspot bridge');
  assert.strictEqual(L.sameSubnet('192.168.1.20', '192.168.1.1', '255.255.255.0'), true);
  assert.strictEqual(L.sameSubnet('192.168.2.20', '192.168.1.1', '255.255.255.0'), false);

  // Firewall: own rules removed, exactly one inserted; nothing when the table is absent.
  const calls = [];
  const nft = args => { calls.push(args.join(' ')); if (args[0] === 'list') return 'table ip filter\n'; if (args[0] === '-a') return 'tcp dport 18767 accept comment "mgu-ai-agent:motorscope" # handle 42\nother # handle 7\n'; return ''; };
  assert.strictEqual(L.syncFirewall(nft, { address: '192.168.1.1', port: 18767 }), 'scoped');
  assert.ok(calls.includes('delete rule ip filter input handle 42'));
  assert.ok(!calls.some(c => /handle 7/.test(c)));
  assert.ok(calls.some(c => c.startsWith('insert rule ip filter input iifname "wlan_bridge" ip daddr 192.168.1.1 tcp dport 18767 accept comment')));
  assert.strictEqual(L.syncFirewall(() => 'table inet other\n', null), 'not_present');

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ms-link-'));
  let refreshed = 0;
  const sets = [{ date: '2025-06-02', km: 98000, dealer: '0123456', status: 'SERVICE_PERFORMED', correction: 0,
    services: [{ code: 1, scope: 'OELSERVICE', label: 'Motoroel', status: 'SERVICE_PERFORMED', remainingKm: 30000, remainingTime: 24 }] }];
  const link = L.create({ dataDir: dir, nft: () => 'table inet x\n',
    interfaces: () => ({ wlan_bridge: [{ family: 'IPv4', address: '127.0.0.1', netmask: '255.0.0.0', internal: false }] }),
    vehicleData: () => ({ appState: 'running', mileageKm: 142380, serviceHistory: { status: 'E_OK', readAt: '2026-12-10T08:00:00Z', sets } }),
    requestHistory: () => { refreshed++; } });
  link.tick();
  await new Promise(r => setTimeout(r, 150));
  const st = link.status();
  assert.strictEqual(st.listening, true);
  assert.ok(/^\d{6}$/.test(st.code));
  const call = (method, p, body, token) => new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const req = http.request({ host: '127.0.0.1', port: L.PORT, method, path: p, headers: Object.assign({ 'content-type': 'application/json' }, token ? { authorization: 'Bearer ' + token } : {}) }, res => {
      let t = ''; res.on('data', c => { t += c; }); res.on('end', () => resolve({ status: res.statusCode, body: t ? JSON.parse(t) : null }));
    });
    req.on('error', reject); if (data) req.write(data); req.end();
  });
  assert.strictEqual((await call('GET', '/motorscope/v1/hello')).body.service, 'bmw-ai-mgu-link');
  assert.strictEqual((await call('GET', '/motorscope/v1/service-history')).status, 401);
  assert.strictEqual((await call('POST', '/motorscope/v1/pair', { code: '000000' === st.code ? '111111' : '000000' })).status, 401);
  const paired = await call('POST', '/motorscope/v1/pair', { code: st.code, name: 'iPhone' });
  assert.strictEqual(paired.status, 200);
  const token = paired.body.token;
  const h = await call('GET', '/motorscope/v1/service-history', null, token);
  assert.strictEqual(h.status, 200);
  assert.strictEqual(h.body.mileageKm, 142380);
  assert.deepStrictEqual(h.body.serviceHistory.sets, sets);
  assert.strictEqual((await call('POST', '/motorscope/v1/service-history/refresh', {}, token)).status, 202);
  assert.strictEqual(refreshed, 1);
  assert.strictEqual(JSON.stringify(JSON.parse(fs.readFileSync(path.join(dir, 'motorscope-link.json'), 'utf8'))).includes(token), false, 'only the token hash is stored');
  link.newCode();
  assert.strictEqual((await call('GET', '/motorscope/v1/service-history', null, token)).status, 401, 'new code revokes pairings');
  for (let i = 0; i < 5; i++) await call('POST', '/motorscope/v1/pair', { code: 'x' });
  assert.strictEqual((await call('POST', '/motorscope/v1/pair', { code: link.status().code })).status, 429, 'rate limit');
  await new Promise(r => link.stop(r));
  console.log('motorscope-link: ok');
})().catch(e => { console.error(e); process.exit(1); });
