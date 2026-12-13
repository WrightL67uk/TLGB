/** Page titles and descriptions sized so Google can show them in full. */
export const TITLE_MAX = 60;
export const DESC_MAX = 160;

/** Cuts at a word boundary, never mid-word. */
export function clip(text: string, max: number) {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 2);
  const space = cut.lastIndexOf(' ');
  return `${(space > 0 ? cut.slice(0, space) : cut).replace(/[\s,;:.&(-]+$/, '')}...`;
}

/** A business's own words with web and email addresses, and the labels in front of them, taken out. Empty if little is left. */
export function plainAbout(text: string | null | undefined) {
  const t = String(text ?? '')
    .replace(/(?:\b(?:website|web|linkedin|facebook|instagram|email)\s*:\s*)?(?:https?:\/\/\S+|www\.\S+|\S+@\S+\.\S+)/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return t.length >= 40 ? t : '';
}

/** "Name in the X area: a, b, c and more." with as many trades as fit in the length given. */
export function tradesSentence(name: string, place: string, trades: string[], max = DESC_MAX) {
  const write = (n: number) => `${name}${place}: ${trades.slice(0, n).join(', ')}${n < trades.length ? ' and more' : ''}.`;
  let n = trades.length;
  while (n > 1 && write(n).length > max) n -= 1;
  return clip(write(n), max);
}

/** Takes the wordings in order of preference and uses the first that fits, with as much of the brand name as there is room for. */
export function pageTitle(...options: string[]) {
  for (const o of options) {
    for (const brand of [' | The Little Green Book', ' | TLGB', '']) {
      if (o.length + brand.length <= TITLE_MAX) return `${o}${brand}`;
    }
  }
  return clip(options[options.length - 1], TITLE_MAX);
}

/** Adds the first ending that fits after the main sentence; the main sentence alone is clipped if need be. */
export function pageDescription(main: string, ...endings: string[]) {
  const m = main.replace(/\s+/g, ' ').trim();
  const end = endings.find((e) => m.length + 1 + e.length <= DESC_MAX);
  return end ? `${m} ${end}` : clip(m, DESC_MAX);
}

/** Shorter trade names, used in titles only where the full wording will not fit. */
const SHORT: Record<string, string> = {
  'landscape-designer': 'Garden designers', arborist: 'Tree surgeons', 'grounds-maintenance': 'Grounds maintenance',
  'hard-landscaping': 'Hard landscaping', 'garden-buildings': 'Garden buildings', 'play-sports': 'Play and sports surfacing',
  gritting: 'Gritting contractors', nursery: 'Plant nurseries', 'plant-hire': 'Plant hire', gardener: 'Gardeners', turfing: 'Turfing',
  'artificial-grass': 'Artificial grass', surfacing: 'Surfacing contractors', walling: 'Walling and masonry', 'decking-timber': 'Decking and pergolas',
  drainage: 'Drainage contractors', 'green-roofs': 'Green roof specialists', 'water-features': 'Pond specialists', lighting: 'Garden lighting',
  ecology: 'Ecologists', 'arb-consultant': 'Tree consultants', surveying: 'Land surveyors', 'invasive-species': 'Invasive weed control',
  'rail-highways': 'Rail and highway veg', 'waste-muckaway': 'Muckaway and skips', 'biohazard-cleaning': 'Biohazard cleaning',
  consultancy: 'Landscape consultants', inspections: 'Inspection services',
};
export const tradeShort = (slug: string, fallback: string) => SHORT[slug] ?? fallback;
