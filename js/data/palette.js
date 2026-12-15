// CUD-accessible palette tuned for high contrast on washi paper (#F3EFE6 / #FFFDF9)

export const HOUSES = {
  imperial: {
    id: 'imperial',
    name: '皇室・桐壺系',
    color: '#005A9C',
    hex: 0x005A9C,
    light: '#1D4ED8'
  },
  genji: {
    id: 'genji',
    name: '光源氏・六条院',
    color: '#B45309',
    hex: 0xB45309,
    light: '#D97706'
  },
  sadaijin: {
    id: 'sadaijin',
    name: '左大臣・頭中将家',
    color: '#007A5A',
    hex: 0x007A5A,
    light: '#059669'
  },
  udaijin: {
    id: 'udaijin',
    name: '右大臣家',
    color: '#B84200',
    hex: 0xB84200,
    light: '#C2410C'
  },
  fujitsubo: {
    id: 'fujitsubo',
    name: '藤壺・式部卿宮家',
    color: '#9A3B7A',
    hex: 0x9A3B7A,
    light: '#A21CAF'
  },
  uji: {
    id: 'uji',
    name: '宇治八の宮・次世代',
    color: '#1E7898',
    hex: 0x1E7898,
    light: '#0369A1'
  }
};

export const HOUSE_ORDER = {
  sadaijin: 0,
  fujitsubo: 1,
  genji: 2,
  imperial: 3,
  udaijin: 4,
  uji: 5
};

export const REL_STYLES = {
  blood: { label: '血縁（実親子・兄妹）', color: '#0066A8', hex: 0x0066A8, dashed: false },
  romance: { label: '婚姻・恋人・思慕', color: '#B45309', hex: 0xB45309, dashed: false },
  secret: { label: '密通・秘密の実子', color: '#9D174D', hex: 0x9D174D, dashed: true, dashSize: 0.7, gapSize: 0.4 },
  adoptive: { label: '養親子・表向きの父', color: '#57534E', hex: 0x57534E, dashed: true, dashSize: 0.25, gapSize: 0.35 }
};

export const GEN_Y = {
  1: 12.5,
  2: 4.2,
  3: -4.2,
  4: -12.5
};

export const GEN_SHORT_NAMES = {
  1: '親世代',
  2: '光源氏世代',
  3: '子世代',
  4: '孫世代'
};

export const GEN_NAMES = {
  1: '親世代（桐壺帝の代）',
  2: '光源氏世代',
  3: '子世代（夕霧・宇治の姫君）',
  4: '孫世代（薫・匂宮）'
};
