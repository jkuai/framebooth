import type { BackgroundId } from '../types';

export interface BackgroundDef { id: BackgroundId; label: string; stops: [string, string] }

/** Fills whatever space isn't covered by a photo frame. */
export const BACKGROUNDS: BackgroundDef[] = [
  { id: 'paper', label: 'Paper', stops: ['#f2ead8', '#e4d9bf'] },
  { id: 'ink', label: 'Ink', stops: ['#1a1628', '#0b0916'] },
  { id: 'bubblegum', label: 'Bubblegum', stops: ['#ff8fcf', '#8f6bff'] },
  { id: 'lagoon', label: 'Lagoon', stops: ['#3de1d0', '#1f5fbf'] },
  { id: 'sunset', label: 'Sunset', stops: ['#ffb347', '#ff4f6d'] },
];

export const getBackground = (id: BackgroundId) => BACKGROUNDS.find((b) => b.id === id) ?? BACKGROUNDS[0];
