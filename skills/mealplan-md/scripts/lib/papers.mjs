// Outputs and paper sizes in millimetres.
//   planner  the weekly fridge planner, landscape: A4, US Letter or A3
//   list     the shopping list: an A5 page, or a phone web page with tick-offs
//   cards    one recipe card per page: A5 with A4/A3, half-letter with US Letter

export const PAPERS = {
  a4: { w: 297, h: 210, label: 'A4 landscape' },
  letter: { w: 279.4, h: 215.9, label: 'US Letter landscape' },
  a3: { w: 420, h: 297, label: 'A3 landscape' },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'a4';

export const LISTS = {
  a5: { w: 148, h: 210, label: 'A5' },
  phone: { label: 'phone web page' },
};
export const LIST_IDS = Object.keys(LISTS);
export const DEFAULT_LIST = 'a5';

export const CARD_PAPERS = {
  a5: { w: 148, h: 210, label: 'A5' },
  'half-letter': { w: 139.7, h: 215.9, label: 'half letter' },
};
/** Recipe cards follow the planner paper: US Letter gets half-letter cards, the rest A5. */
export const cardPaperFor = (paper) => (paper === 'letter' ? 'half-letter' : 'a5');

export const KIND_IDS = ['planner', 'list', 'cards'];
export const KIND_CHOICES = ['all', ...KIND_IDS];
