// Web Push: RFC 8291 şifreleme, RFC 8292 VAPID imzası. Yalnız WebCrypto kullanır.
const S = crypto.subtle, enc = new TextEncoder(), EC = { name: 'ECDH', namedCurve: 'P-256' }, ES = { name: 'ECDSA', namedCurve: 'P-256' };
export const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const coz = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const ek = (...l) => { const o = new Uint8Array(l.reduce((t, x) => t + x.length, 0)); let i = 0; for (const x of l) { o.set(x, i); i += x.length; } return o; };
const hkdf = async (salt, ikm, info, n) => new Uint8Array(await S.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await S.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));
export async function anahtarUret() { const k = await S.generateKey(ES, true, ['sign', 'verify']); return { ozel: await S.exportKey('jwk', k.privateKey), acik: b64(await S.exportKey('raw', k.publicKey)) }; }
export async function sifrele(sub, metin) {
  const ua = coz(sub.keys.p256dh), k = await S.generateKey(EC, true, ['deriveBits']), as = new Uint8Array(await S.exportKey('raw', k.publicKey)), salt = crypto.getRandomValues(new Uint8Array(16));
  const ortak = new Uint8Array(await S.deriveBits({ name: 'ECDH', public: await S.importKey('raw', ua, EC, false, []) }, k.privateKey, 256)), ikm = await hkdf(coz(sub.keys.auth), ortak, ek(enc.encode('WebPush: info\0'), ua, as), 32);
  const cek = await S.importKey('raw', await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']), iv = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  return ek(salt, new Uint8Array([0, 0, 16, 0, 65]), as, new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv }, cek, ek(enc.encode(metin), new Uint8Array([2])))));
}
export async function gonder(sub, veri, vapid, ttl) {
  const j = o => b64(enc.encode(JSON.stringify(o))), g = j({ typ: 'JWT', alg: 'ES256' }) + '.' + j({ aud: new URL(sub.endpoint).origin, exp: Math.floor(Date.now() / 1e3) + 12 * 3600, sub: 'https://tahasenol.github.io/kulliye/' });
  const imza = b64(await S.sign({ name: 'ECDSA', hash: 'SHA-256' }, await S.importKey('jwk', vapid.ozel, ES, false, ['sign']), enc.encode(g)));
  return fetch(sub.endpoint, { method: 'POST', signal: AbortSignal.timeout(20000), headers: { TTL: String(ttl), Urgency: 'high', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', Authorization: `vapid t=${g}.${imza}, k=${vapid.acik}` }, body: await sifrele(sub, JSON.stringify(veri)) });
}
