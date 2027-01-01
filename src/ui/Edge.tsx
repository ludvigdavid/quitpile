import type { ReactNode } from 'react';

/** Only the web page needs its background once more at the top. */
export const Edge = (_: { width: number; height: number; children: ReactNode }) => null;
