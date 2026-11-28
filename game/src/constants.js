export const DISTANCE_TO_ESCAPE = 1600;
export const LANES = Object.freeze([-1, 0, 1]);

export const PALETTE = Object.freeze({
  ink: '#202b36', deep: '#293744', paper: '#f1e5c9', cream: '#f7edda',
  gold: '#edbf63', pumpkin: '#d76e43', rust: '#9a4938', leaf: '#74865d',
  mint: '#a7b69a', paleBlue: '#b7c6c4', straw: '#d9ad61', berry: '#8b4b56',
  danger: '#df5e49', shadow: '#16232d',
});

export const CHAPTERS = Object.freeze([
  { id: 'orchard', label: 'MOONLIT ORCHARD', start: 0, end: 520, sky: '#d78962', ground: '#4c614f', road: '#705d4b' },
  { id: 'barn', label: 'THE LANTERN BARN', start: 520, end: 1060, sky: '#8f6255', ground: '#493c38', road: '#695243' },
  { id: 'kitchen', label: 'THE FARMHOUSE KITCHEN', start: 1060, end: DISTANCE_TO_ESCAPE, sky: '#c17a55', ground: '#54534a', road: '#8a735d' },
]);

export function chapterAt(distance) {
  return CHAPTERS.findLast((chapter) => distance >= chapter.start) ?? CHAPTERS[0];
}

export function createRandom(seed = 1) {
  let state = (Number(seed) >>> 0) || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

