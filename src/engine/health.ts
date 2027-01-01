// What usually happens in the body after quitting, and how much of the time towards it has passed. Every statement was checked against the source named with it on
// 2027-01-01 or 2027-01-02. Common claims without a good source are left out on purpose ("lung function up by 10 %", "the cilia grow back").
// The percentages are time, never a measurement. Where a source gives a range, 100 % is its later end, so nothing is promised too early. Where the WHO and the CDC differ on the heart, the later CDC times are used.
export type Source = { text: string; url: string };
export type Step = { id: string; icon: 'leaf' | 'pulse' | 'drop' | 'wind' | 'cup' | 'flame' | 'smile' | 'lungs' | 'heart' | 'shield'; /** Days after quitting at 100 %. */ day: number; name: string; text: string; /** What 100 % means. */ full: string; source: Source };
const DAY = 864e5, YEAR = 365.25;
const who = (text: string) => ({ text: `World Health Organization: ${text}`, url: 'https://www.who.int/news-room/q-a-detail/health-benefits-of-smoking-cessation' }), cdc = (text: string) => ({ text: `CDC, the US health agency: ${text}`, url: 'https://www.cdc.gov/tobacco/about/benefits-of-quitting.html' });
export const STEPS: Step[] = [
  { id: 'pulse', icon: 'pulse', day: 1 / 72, name: 'Calmer heart', text: 'Heart rate and blood pressure drop.', full: '20 minutes', source: who('within 20 minutes.') },
  { id: 'co', icon: 'drop', day: 0.5, name: 'Normal carbon monoxide', text: 'The carbon monoxide from smoking leaves your blood.', full: '12 hours', source: who('after 12 hours the level in the blood drops to normal. The CDC says it can take several days.') },
  { id: 'nicotine', icon: 'leaf', day: 1, name: 'No nicotine in the blood', text: 'The nicotine has left your blood.', full: '24 hours', source: cdc('after 24 hours the level in the blood drops to zero.') },
  { id: 'taste', icon: 'cup', day: 2, name: 'Better taste and smell', text: 'Food may taste and smell better.', full: '48 hours', source: { text: 'NHS: after 48 hours.', url: 'https://www.nhs.uk/better-health/quit-smoking/ready-to-quit-smoking/what-could-happen-when-you-quit-smoking' } },
  { id: 'hardest', icon: 'flame', day: 3, name: 'Past the hardest days', text: 'Withdrawal is usually strongest in the first 3 days.', full: '3 days', source: { text: 'US National Cancer Institute: symptoms peak during the first 3 days and usually ease over the first month.', url: 'https://www.cancer.gov/about-cancer/causes-prevention/risk/tobacco/withdrawal-fact-sheet' } },
  { id: 'withdrawal', icon: 'smile', day: 28, name: 'Withdrawal over', text: 'Withdrawal lasts 3 to 4 weeks on average. Some people feel it for longer.', full: '4 weeks, the later end of 3 to 4 weeks', source: { text: 'NHS, on nicotine withdrawal.', url: 'https://www.nhs.uk/better-health/quit-smoking/staying-smoke-free/managing-nicotine-withdrawal-symptoms' } },
  { id: 'lungs', icon: 'lungs', day: 84, name: 'Better lung function', text: 'Lungs usually begin to work better within weeks.', full: '12 weeks, the later end of 2 to 12 weeks', source: who('lung function increases 2 to 12 weeks after quitting.') },
  { id: 'circulation', icon: 'pulse', day: 84, name: 'Better circulation', text: 'Blood flows more easily through the body.', full: '12 weeks, the later end of 2 to 12 weeks', source: who('circulation improves 2 to 12 weeks after quitting.') },
  { id: 'cough', icon: 'wind', day: 365, name: 'Less coughing', text: 'Coughing and shortness of breath usually ease. In the first weeks you may cough more than before.', full: '12 months, the later end of 1 to 12 months', source: cdc('1 to 12 months after quitting. Extra coughing in the first week was seen in a study by Ussher and others, 2003.') },
  { id: 'attack', icon: 'heart', day: 2 * YEAR, name: 'Lower heart attack risk', text: 'The risk of a heart attack drops sharply.', full: '2 years, the later end of 1 to 2 years', source: cdc('1 to 2 years after quitting.') },
  { id: 'cancer', icon: 'shield', day: 5 * YEAR, name: 'Lower lung cancer risk', text: 'The risk of lung cancer is clearly lower than if you had kept smoking.', full: '5 years', source: { text: 'Among people who had smoked heavily, the risk was 39 % lower within five years. It stays higher than for someone who never smoked (Framingham Heart Study, Tindle and others, 2018).', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6235683' } },
  { id: 'heart', icon: 'heart', day: 6 * YEAR, name: 'Half the added heart risk', text: 'The extra risk of heart disease that smoking gave is cut in half.', full: '6 years, the later end of 3 to 6 years', source: cdc('3 to 6 years after quitting.') },
  { id: 'stroke', icon: 'shield', day: 10 * YEAR, name: 'Lower stroke risk', text: 'The risk of stroke goes down. So does the extra risk of cancer in the mouth and throat, by half.', full: '10 years, the later end of 5 to 10 years', source: cdc('5 to 10 years after quitting.') },
  { id: 'half', icon: 'lungs', day: 15 * YEAR, name: 'Half the lung cancer risk', text: 'The risk of lung cancer is about half of what it would have been if you had kept smoking.', full: '15 years, the later end of 10 to 15 years', source: { text: 'US Surgeon General, 2020: about half the risk of someone who keeps smoking, 10 to 15 years after quitting.', url: 'https://www.cdc.gov/tobacco/sgr/2020-smoking-cessation/pdfs/2020-cessation-sgr-chapter-4-508c.pdf' } },
  { id: 'nonsmoker', icon: 'heart', day: 15 * YEAR, name: 'A heart like a non-smoker\'s', text: 'The risk of heart disease is close to that of someone who doesn\'t smoke.', full: '15 years', source: cdc('15 years after quitting.') },
];
/** Shown with the lung steps. */
export const LUNGS: { text: string; source: Source }[] = [
  { text: 'After a year, lungs age about half as fast as in people who keep smoking.', source: { text: 'Lung Health Study, 2000, on smokers with early lung disease.', url: 'https://www.ipcrg.org/node/705' } },
  { text: 'Some damage, as in the lung disease COPD, can\'t be cured. Even then, quitting is what helps most. See a doctor if you have been coughing for three weeks or more.', source: { text: 'NHS.', url: 'https://www.nhs.uk/conditions/chronic-obstructive-pulmonary-disease-copd/' } },
];
export const AGAIN: { text: string; source: Source } = { text: 'You started again, and your earlier time without smoking still counts for your lungs.', source: { text: 'Lung Health Study, Murray and others, 1998.', url: 'https://doi.org/10.1016/S0895-4356(98)00120-6' } };
/** Part of the time that has passed, 0 to 1. */
export const progress = (s: Step, ms: number) => Math.max(0, Math.min(1, ms / (s.day * DAY)));
/** Cut, never rounded up, so 100 is only shown when it is reached. Small ones get a decimal, so they move too. */
export const percent = (part: number) => { const d = part > 0 && part < 0.1 ? 1 : 0; return (Math.floor(part * 100 * 10 ** d + 1e-7) / 10 ** d).toFixed(d) + '%'; };
export const left = (s: Step, ms: number) => {
  const h = Math.max(0, s.day * 24 - ms / 36e5), say = (n: number, w: string) => `${Math.ceil(n)} ${w}${Math.ceil(n) === 1 ? '' : 's'} left`;
  return !h ? 'Accomplished' : h < 1 ? `${Math.ceil(h * 60)} min left` : h < 48 ? say(h, 'hour') : h < 61 * 24 ? say(h / 24, 'day') : h < 730 * 24 ? say(h / 24 / 30.44, 'month') : say(h / 24 / YEAR, 'year');
};
