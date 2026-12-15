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
  overview: { target: [0, 0, 0.5],     radius: 46, theta: 0.42, phi: 1.15 },
  front:    { target: [0, 0, 0],       radius: 46, theta: 0.0,  phi: 1.48 },
  top:      { target: [0, 0, 0.5],     radius: 50, theta: 0.0,  phi: 0.12 },
  side:     { target: [0, 0, 0.5],     radius: 46, theta: 1.57, phi: 1.45 },
  genji:    { target: [-1.0, 2.5, -1.5], radius: 24, theta: 0.35, phi: 1.18 },
  uji:      { target: [12.0, -4.5, 8.5], radius: 28, theta: 0.25, phi: 1.18 },
  secret:   { target: [1.5, 1.5, -2.0],  radius: 34, theta: 0.32, phi: 1.22 }
};
