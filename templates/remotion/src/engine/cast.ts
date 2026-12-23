// The cast: colours and extras only. The heads are dark so the clothes do the talking.
import type { Look } from './rig';
export const CAST: Record<string, Look> = {
  you: { hoodie: '#f2b134', rim: '#7fd7ff', head: '#14121c', pants: '#1b1a2e', shoe: '#f6efe0', accent: '#e8453c' },
  mia: { hoodie: '#ff5d8f', rim: '#ffd7a8', head: '#1a1220', pants: '#22203a', shoe: '#fff1de', accent: '#7ff0d0', extras: ['bun'] },
  boss: { hoodie: '#2f4f8f', rim: '#a8c8ff', head: '#15131d', pants: '#14142a', shoe: '#2a2a3a', accent: '#d1432f', outfit: 'suit', extras: ['glasses', 'tie', 'mustache'] },
};
