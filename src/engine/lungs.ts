// What usually happens to the lungs after quitting, and how much of the time towards it has passed. Every statement was checked against the source named with it on
// 2027-01-01; common claims without a good source are left out on purpose ("breathing is easier after 72 hours", "lung function up by 10 %", "the cilia grow back").
// The percentages are time, never a measurement. Where a source gives a range, 100 % is its later end, so nothing is promised too early.
export type Source = { text: string; url: string };
export type Step = { /** Days after quitting at 100 %. */ day: number; name: string; text: string; /** What 100 % means. */ full: string; source: Source };
const WHO = 'https://www.who.int/news-room/q-a-detail/health-benefits-of-smoking-cessation', DAY = 864e5;
export const STEPS: Step[] = [
  { day: 0.5, name: 'Normal carbon monoxide', text: 'The carbon monoxide from smoking leaves your blood.', full: '12 hours', source: { text: 'World Health Organization: after 12 hours the level in the blood has dropped to normal.', url: WHO } },
  { day: 84, name: 'Better lung function', text: 'Lungs usually begin to work better within weeks.', full: '12 weeks, the later end of 2 to 12 weeks', source: { text: 'World Health Organization: lung function increases 2 to 12 weeks after quitting.', url: WHO } },
  { day: 365, name: 'Less coughing', text: 'Coughing and shortness of breath usually ease. In the first weeks you may cough more than before.', full: '12 months, the later end of 1 to 12 months', source: { text: 'CDC, the US health agency: 1 to 12 months after quitting. Extra coughing in the first week was seen in a study by Ussher and others, 2003.', url: 'https://www.cdc.gov/tobacco/about/benefits-of-quitting.html' } },
  { day: 1826.25, name: 'Lower cancer risk', text: 'The risk of lung cancer is clearly lower than if you had kept smoking.', full: '5 years', source: { text: 'Among people who had smoked heavily, the risk was 39 % lower within five years. It stays higher than for someone who never smoked (Framingham Heart Study, Tindle and others, 2018).', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6235683' } },
  { day: 5478.75, name: 'Half the cancer risk', text: 'The risk of lung cancer is about half of what it would have been if you had kept smoking.', full: '15 years, the later end of 10 to 15 years', source: { text: 'US Surgeon General, 2020: about half the risk of someone who keeps smoking, 10 to 15 years after quitting.', url: 'https://www.cdc.gov/tobacco/sgr/2020-smoking-cessation/pdfs/2020-cessation-sgr-chapter-4-508c.pdf' } },
];
/** Shown with every source. */
export const MORE: { text: string; source: Source }[] = [
  { text: 'After a year, lungs age about half as fast as in people who keep smoking.', source: { text: 'Lung Health Study, 2000, on smokers with early lung disease', url: 'https://www.ipcrg.org/node/705' } },
  { text: 'Some damage, as in the lung disease COPD, can\'t be cured. Even then, quitting is what helps most. See a doctor if you have been coughing for three weeks or more.', source: { text: 'NHS', url: 'https://www.nhs.uk/conditions/chronic-obstructive-pulmonary-disease-copd/' } },
];
export const AGAIN: { text: string; source: Source } = { text: 'You started again, and your earlier time without smoking still counts for your lungs.', source: { text: 'Lung Health Study, Murray and others, 1998', url: 'https://doi.org/10.1016/S0895-4356(98)00120-6' } };
/** Part of the time that has passed, 0 to 1. */
export const progress = (s: Step, ms: number) => Math.max(0, Math.min(1, ms / (s.day * DAY)));
/** The first step that isn't reached, or the last one when all are. */
export const next = (ms: number) => { const i = STEPS.findIndex(s => progress(s, ms) < 1); return i < 0 ? STEPS.length - 1 : i; };
/** Cut, never rounded up, so 100 is only shown when it is reached. */
export const percent = (part: number, decimals: number) => (Math.floor(part * 100 * 10 ** decimals + 1e-7) / 10 ** decimals).toFixed(part >= 1 ? 0 : decimals);
/** As many decimals as it takes for the number to move every minute or so, on the long ones every few minutes. */
export const decimals = (s: Step) => (s.day < 1 ? 2 : s.day < 100 ? 3 : 4);
export const left = (s: Step, ms: number) => {
  const h = Math.max(0, s.day * 24 - ms / 36e5), say = (n: number, w: string) => `${Math.ceil(n)} ${w}${Math.ceil(n) === 1 ? '' : 's'} left`;
  return !h ? 'Reached' : h < 1 ? `${Math.ceil(h * 60)} min left` : h < 48 ? say(h, 'hour') : h < 61 * 24 ? say(h / 24, 'day') : h < 730 * 24 ? say(h / 24 / 30.44, 'month') : say(h / 24 / 365.25, 'year');
};
