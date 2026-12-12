'use strict';
/**
 * One UDS request to one control unit, asked for by the companion agent after the owner approved it on the Pi.
 *
 *   read    : 0x22 ReadDataByIdentifier, one DID.
 *   control : 0x2E WriteDataByIdentifier, 0x2F InputOutputControlByIdentifier, 0x31 RoutineControl,
 *             optionally inside the extended session (0x10 03, back to 0x10 01 afterwards).
 *
 * Never: ECU reset (0x11), clearing the fault memory (0x14), security access (0x27), communication
 * control (0x28), flashing (0x34-0x37, 0x3D), DTC settings (0x85), the programming session (0x10 02)
 * or functional (all-ECU) addressing. Control requests are refused while the car is moving.
 */
const READ = { 0x22: true };
const CONTROL = { 0x2E: true, 0x2F: true, 0x31: true };
const NRC = {
    0x10: 'general reject', 0x11: 'service not supported', 0x12: 'sub-function not supported', 0x13: 'bad length or format',
    0x14: 'response too long', 0x21: 'busy, repeat request', 0x22: 'conditions not correct', 0x24: 'request sequence error',
    0x25: 'no response from sub-net', 0x26: 'failure prevents execution', 0x31: 'request out of range',
    0x33: 'security access denied', 0x35: 'invalid key', 0x70: 'upload/download not accepted', 0x72: 'general programming failure',
    0x7E: 'sub-function not supported in active session', 0x7F: 'service not supported in active session',
    0x81: 'rpm too high', 0x82: 'rpm too low', 0x83: 'engine is running', 0x84: 'engine is not running',
    0x88: 'vehicle speed too high', 0x8F: 'brake switch not closed', 0x90: 'shifter not in park', 0x93: 'voltage too high', 0x92: 'voltage too low',
};
const MAX_DATA = 64;

function fail(code, message) { const e = new Error(message); e.code = code; return e; }
const hex = (bytes) => bytes.map((b) => (b < 16 ? '0' : '') + b.toString(16).toUpperCase()).join(' ');

function bytesOf(value) {
    if (typeof value !== 'string') throw fail('bad_data', 'data must be hex text');
    const clean = value.replace(/0x/gi, '').replace(/[\s,:-]/g, '');
    if (!/^([0-9a-fA-F]{2})*$/.test(clean)) throw fail('bad_data', 'data is not hex bytes');
    const out = [];
    for (let i = 0; i < clean.length; i += 2) out.push(parseInt(clean.slice(i, i + 2), 16));
    return out;
}

/** Checks a request from the agent and returns it normalised; throws with a code on anything not allowed. */
function validate(req) {
    if (!req || typeof req !== 'object') throw fail('bad_request', 'request missing');
    const mode = req.mode;
    if (mode !== 'read' && mode !== 'control') throw fail('bad_mode', 'mode must be read or control');
    const ecu = req.ecu;
    if (typeof ecu !== 'number' || ecu !== Math.floor(ecu) || ecu < 0x01 || ecu > 0xDE)
        throw fail('bad_ecu', 'ecu must be a physical address 0x01..0xDE');
    const service = req.service;
    const data = bytesOf(req.data || '');
    if (data.length > MAX_DATA) throw fail('bad_data', 'at most ' + MAX_DATA + ' data bytes');
    if (mode === 'read') {
        if (!READ[service]) throw fail('service_refused', 'read allows only 0x22');
        if (data.length !== 2) throw fail('bad_data', '0x22 needs exactly one DID (2 bytes)');
    } else {
        if (!CONTROL[service]) throw fail('service_refused', 'control allows only 0x2E, 0x2F and 0x31');
        if (service === 0x31 && (data.length < 3 || [1, 2, 3].indexOf(data[0]) === -1))
            throw fail('bad_data', '0x31 needs a sub-function (01 start, 02 stop, 03 results) and a routine id');
        if ((service === 0x2E || service === 0x2F) && data.length < 3) throw fail('bad_data', 'DID plus at least one byte');
    }
    const session = req.session === 'extended' ? 'extended' : 'default';
    if (mode === 'read' && session !== 'default') throw fail('bad_session', 'reads run in the default session');
    return { mode, ecu, service, data, session };
}

/** A reply is ours when it echoes the service and its identifier (DID or routine), or rejects that service. */
function acceptFor(service, data) {
    const echo = service === 0x31 ? data.slice(0, 3) : data.slice(0, 2);
    return (uds) => Array.isArray(uds) && uds.length >= 2 && (
        (uds[0] === service + 0x40 && echo.every((b, i) => uds[i + 1] === b)) ||
        (uds[0] === 0x7F && uds[1] === service));
}

async function session(diag, ecu, sub) {
    const accept = (uds) => Array.isArray(uds) && ((uds[0] === 0x50 && uds[1] === sub) || (uds[0] === 0x7F && uds[1] === 0x10));
    const reply = await diag.physical(ecu, 0x10, [sub], 3000, accept, { maxRetries: 1, callTimeoutMs: 4000, hardTimeoutMs: 12000 });
    if (!reply) return { ok: false, error: 'no reply' };
    if (reply[0] === 0x7F) return { ok: false, nrc: reply[2], nrcText: NRC[reply[2]] || null };
    return { ok: true };
}

/**
 * Runs a validated request. diag is the guarded transport; allow(true) opens it for control services for
 * exactly this request. moving() tells whether the car is driving.
 */
async function run(diag, r, opts) {
    const o = opts || {};
    const out = { mode: r.mode, ecu: r.ecu, service: r.service, request: hex([r.service].concat(r.data)), session: r.session,
        reply: null, ok: false, nrc: null, nrcText: null, error: null, at: new Date().toISOString() };
    if (r.mode === 'control' && o.moving && o.moving()) { out.error = 'vehicle_moving'; return out; }
    if (o.allow) o.allow(r.mode === 'control');
    try {
        if (r.session === 'extended') {
            const s = await session(diag, r.ecu, 0x03);
            out.sessionChange = s;
            if (!s.ok) { out.error = 'extended session refused'; return out; }
        }
        const accept = acceptFor(r.service, r.data);
        const reply = await diag.physical(r.ecu, r.service, r.data, 5000, accept,
            { maxRetries: 1, callTimeoutMs: 6000, hardTimeoutMs: 30000, pendingTimeoutMs: 15000 });
        if (!reply) out.error = 'no reply';
        else {
            out.reply = hex(reply);
            if (reply[0] === 0x7F) { out.nrc = reply[2]; out.nrcText = NRC[reply[2]] || null; }
            else { out.ok = true; out.payload = hex(reply.slice(r.service === 0x31 ? 4 : 3)); }
        }
    } finally {
        if (r.session === 'extended') {
            try { out.sessionReset = await session(diag, r.ecu, 0x01); } catch (e) { out.sessionReset = { ok: false, error: String(e.message || e) }; }
        }
        if (o.allow) o.allow(false);
    }
    return out;
}

module.exports = { validate, run, acceptFor, bytesOf, NRC, READ, CONTROL };
