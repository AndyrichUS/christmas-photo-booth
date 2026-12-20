// Family unlock: the album's upload preset and tag are stored encrypted in config.js.
// Entering the family password decrypts them on this device (remembered afterwards).
window.Fam = (() => {
  const KEY = 'gsb-fam';
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  function get() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  async function unlock(pw) {
    const f = (window.BOOTH_CONFIG || {}).fam;
    if (!f) throw new Error('The family album is not set up yet.');
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(f.salt), iterations: f.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    let plain;
    try { plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(f.iv) }, key, b64(f.data)); }
    catch (e) { throw new Error('That password isn\'t right.'); }
    const s = JSON.parse(new TextDecoder().decode(plain));
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    return s;
  }
  function lock() { try { localStorage.removeItem(KEY); } catch (e) {} }
  return { get, unlock, lock };
})();
