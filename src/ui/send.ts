import { Platform, Share } from 'react-native';
/** Opens the phone's own share sheet, or copies the text where there is none. */
export const send = async (text: string): Promise<'sent' | 'copied' | 'no'> => {
  if (Platform.OS !== 'web') return Share.share({ message: text }).then(r => (r.action === Share.dismissedAction ? 'no' : 'sent'), () => 'no');
  if (navigator.share) try { await navigator.share({ text }); return 'sent'; } catch (e) { if ((e as Error).name === 'AbortError') return 'no'; }
  return navigator.clipboard.writeText(text).then(() => 'copied', () => 'no');
};
