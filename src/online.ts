// Where the rewards that are the same on every phone are kept (tools/rewards.sql). Both values are public by design. Without them each phone has its own rewards.
// Only the rewards go there. Her days, habits and money never leave the phone.
const URL: string = 'https://vjaiaeywdttaogfksagl.supabase.co', KEY: string = 'sb_publishable_DwO9YSoyDh3Do4bVAm1h2A_wqkalGEB';
/** The database answered, but with an error. Anything else that fails is the connection. */
class Refused extends Error {}
export const trouble = (e: unknown) => (e instanceof Refused ? `The database gave an error (${e.message}).` : 'No connection.');
const call = async (name: string, body: object): Promise<unknown> => {
  const r = await fetch(`${URL}/rest/v1/rpc/${name}`, { method: 'POST', headers: { 'content-type': 'application/json', apikey: KEY, ...(KEY.startsWith('ey') ? { authorization: `Bearer ${KEY}` } : {}) }, body: JSON.stringify(body) });
  if (!r.ok) throw new Refused(`${r.status}`); return r.json();
};
/** Before the codes when all rewards are turned off. */
const OFF = 'off ';
export const fetchCodes = async () => { const x = (await call('quitpile_get', {})) as { codes?: unknown; set?: unknown } | null; if (typeof x?.codes !== 'string') throw new Error('no answer'); const off = x.codes.startsWith(OFF); return { codes: off ? x.codes.slice(OFF.length) : x.codes, off, /** Someone has chosen a password. */ set: x.set === true }; };
export const putCodes = async (password: string, codes: string, off: boolean) => (await call('quitpile_put', { password, new_codes: (off ? OFF : '') + codes })) as 'ok' | 'wrong' | 'short';
