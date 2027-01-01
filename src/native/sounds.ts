export const FILES = {
  clink0: require('../../assets/sound/clink0.wav'), clink1: require('../../assets/sound/clink1.wav'), clink2: require('../../assets/sound/clink2.wav'),
  clink3: require('../../assets/sound/clink3.wav'), clink4: require('../../assets/sound/clink4.wav'), clink5: require('../../assets/sound/clink5.wav'),
  ring: require('../../assets/sound/ring.wav'), pop: require('../../assets/sound/pop.wav'),
};
export type Sound = keyof typeof FILES;
/** rate: 1 as recorded. bright: 0 dull to 1 clear. pan: -1 left to 1 right. The phone app uses volume and rate only. */
export type Tone = { volume: number; rate?: number; bright?: number; pan?: number };
