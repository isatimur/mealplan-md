// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import farmhouse from './farmhouse.mjs';
import grid from './grid.mjs';
import family from './family.mjs';
import chalkboard from './chalkboard.mjs';
import bento from './bento.mjs';

export const THEMES = Object.fromEntries([farmhouse, grid, family, chalkboard, bento].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'farmhouse';
