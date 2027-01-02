const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
export const useStill = () => calm.matches;
