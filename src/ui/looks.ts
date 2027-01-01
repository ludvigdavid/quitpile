/** The looks to choose between. bands: the colours behind the parts of the time, from the top, and on: the letters on them. page: behind the calendar and the numbers. */
export type Look = { name: string; bands: string[]; on: string[]; page: string; ink: string; soft: string; accent: string; onAccent: string; tint: string; /** On the lungs' band: running text, and the drawing. */ ink2: string; accentOn2: string; float: 'petal' | 'star' | 'bubble' | 'sun' };
export const LOOKS: Look[] = [
  { name: 'Berry', bands: ['#A3294F', '#EDBFBE', '#F8E3DF', '#E9B3B1'], on: ['#FFF4F0', '#3D2431', '#A3294F', '#3D2431'], page: '#FBF6F1', ink: '#3D2431', soft: '#6F505C', accent: '#A3294F', onAccent: '#FFF4F0', tint: '#F3D0CC', ink2: '#3D2431', accentOn2: '#A3294F', float: 'petal' },
  { name: 'Night', bands: ['#2B1A2E', '#54294B', '#87395D', '#6B3154'], on: ['#F9DDE0', '#F9DDE0', '#FFF1EE', '#F9DDE0'], page: '#1F1322', ink: '#F8E6E4', soft: '#C3A3B0', accent: '#F0A9A8', onAccent: '#2B1A2E', tint: '#54294B', ink2: '#FBE6E4', accentOn2: '#F9C9CC', float: 'star' },
  { name: 'Sea', bands: ['#1F5560', '#8FBFBD', '#D3E6E0', '#B4D4CF'], on: ['#F2FAF7', '#173E46', '#1F5560', '#173E46'], page: '#F5FAF7', ink: '#173E46', soft: '#47686C', accent: '#1F5560', onAccent: '#F2FAF7', tint: '#C7E0DA', ink2: '#173E46', accentOn2: '#1F5560', float: 'bubble' },
  { name: 'Dawn', bands: ['#BC4E37', '#F2B08A', '#FBDDC2', '#F7C7A4'], on: ['#FFF6EC', '#4A2418', '#B0452E', '#4A2418'], page: '#FFF8F0', ink: '#4A2418', soft: '#7D5546', accent: '#B0452E', onAccent: '#FFF6EC', tint: '#FAD7BB', ink2: '#4A2418', accentOn2: '#B0452E', float: 'sun' },
];
export const lookOf = (name: string) => LOOKS.find(l => l.name === name) ?? LOOKS[0];
/** A colour between two, k of the way from a to b. */
export const mix = (a: string, b: string, k: number) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
