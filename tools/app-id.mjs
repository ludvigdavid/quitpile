// Registers the app's ID with Apple if it is missing, and says whether the app exists in App Store Connect.
// Env: KEY_FILE, KID, ISS.
import { createPrivateKey, sign } from 'node:crypto';
import { readFileSync } from 'node:fs';

const BUNDLE = JSON.parse(readFileSync('app.json')).expo.ios.bundleIdentifier;
const enc = o => Buffer.from(JSON.stringify(o)).toString('base64url'), now = Math.floor(Date.now() / 1000);
const head = `${enc({ alg: 'ES256', kid: process.env.KID, typ: 'JWT' })}.${enc({ iss: process.env.ISS, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' })}`;
const jwt = `${head}.${sign('sha256', Buffer.from(head), { key: createPrivateKey(readFileSync(process.env.KEY_FILE)), dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
const api = async (path, body) => {
  const r = await fetch('https://api.appstoreconnect.apple.com/v1/' + path, { method: body ? 'POST' : 'GET', headers: { Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${path.split('?')[0]}: ${r.status} ${(j.errors ?? []).map(e => e.detail ?? e.title).join('; ')}`);
  return j;
};
const ids = await api(`bundleIds?filter[identifier]=${BUNDLE}&limit=50`);
if (ids.data.some(x => x.attributes.identifier === BUNDLE)) console.log(`App ID ${BUNDLE}: exists`);
else { await api('bundleIds', { data: { type: 'bundleIds', attributes: { identifier: BUNDLE, name: 'Quitpile', platform: 'IOS' } } }); console.log(`App ID ${BUNDLE}: registered`); }
const apps = await api(`apps?filter[bundleId]=${BUNDLE}`);
const found = apps.data.find(a => a.attributes.bundleId === BUNDLE);
console.log(found ? `App in App Store Connect: ${found.attributes.name}` : 'App in App Store Connect: missing');
if (!found && process.argv.includes('--need-app')) { console.log('::error::Create the app in App Store Connect first'); process.exit(1); }
