import type { Opened } from './present';
import type { Look } from './taste';
/** The app can't make pictures yet (the website can, snapshot.web.ts), so there is no Send button there. */
export const snapshot: ((x: Opened, look: Look) => Promise<Blob>) | null = null;
export const sendPicture = async (_: Blob): Promise<'sent' | 'saved' | 'no'> => 'no';
