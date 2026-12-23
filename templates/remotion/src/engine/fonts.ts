import { loadFont as loadBig } from '@remotion/google-fonts/Montserrat';
import { loadFont as loadNum } from '@remotion/google-fonts/Oswald';
import { loadFont as loadHand } from '@remotion/google-fonts/Caveat';
export const BIG = loadBig('normal', { weights: ['700', '800', '900'], subsets: ['latin'] }).fontFamily;
export const NUM = loadNum('normal', { weights: ['500', '700'], subsets: ['latin'] }).fontFamily;
export const HAND = loadHand('normal', { weights: ['600'], subsets: ['latin'] }).fontFamily;
