import { clamp } from 'es-toolkit/math';

export const isWide = () => clamp(window.innerWidth, 0, 2000) > 768;
