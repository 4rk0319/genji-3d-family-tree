// Centralized application state & camera presets

export const state = {
  selectedId: null,
  activeArc: 'all',
  activeChapter: 0,
  chapterMode: 'focus', // 'focus' | 'cumulative'
  beginnerMode: true,
  tourStep: 0,
  tourOpen: true,
  dockOpen: window.innerWidth >= 768,
  dockTab: 'tour', // 'filter' | 'tour' | 'trivia' | 'detail'
  viewMode: '3d', // '3d' | '2d'
  compareIds: [],
  activeHouse: null,
  neighborHops: 1, // 1 | 2
  visibleRels: { blood: true, romance: true, secret: true, adoptive: true },
  showPlanes: true,
  showLabels: true,
  autoRotate: false,
  focusSecretMode: false
};

export const PRESETS = {
  overview: { target: [0, 0.5, 1.5], radius: 44, theta: 0.52, phi: 1.12 },
  front:    { target: [0, 0, 0],     radius: 45, theta: 0.0,  phi: 1.48 },
  top:      { target: [-1, 0, 2],    radius: 48, theta: 0.0,  phi: 0.14 },
  side:     { target: [0, 0, 1.5],   radius: 46, theta: 1.57, phi: 1.44 },
  genji:    { target: [0, 3.2, 0],   radius: 23, theta: 0.45, phi: 1.15 },
  uji:      { target: [5.5, -3.0, 10.5], radius: 31, theta: 0.35, phi: 1.12 },
  secret:   { target: [-2, 1.5, -1.5], radius: 34, theta: 0.4, phi: 1.22 }
};
