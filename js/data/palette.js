// Primary colors + simple neutral colors on white/light-gray base (#FFFFFF / #F5F5F5)

export const HOUSES = {
  sadaijin: {
    id: 'sadaijin',
    name: '左大臣・頭中将家',
    shortName: '左大臣家',
    color: '#009944',
    hex: 0x009944
  },
  fujitsubo: {
    id: 'fujitsubo',
    name: '藤壺・式部卿宮家',
    shortName: '藤壺系',
    color: '#9900cc',
    hex: 0x9900cc
  },
  genji: {
    id: 'genji',
    name: '光源氏・六条院',
    shortName: '光源氏',
    color: '#e69900',
    hex: 0xe69900
  },
  imperial: {
    id: 'imperial',
    name: '皇室・桐壺系',
    shortName: '皇室',
    color: '#0066ff',
    hex: 0x0066ff
  },
  udaijin: {
    id: 'udaijin',
    name: '右大臣家',
    shortName: '右大臣家',
    color: '#dd2222',
    hex: 0xdd2222
  },
  uji: {
    id: 'uji',
    name: '宇治八の宮・次世代',
    shortName: '宇治・次世代',
    color: '#0099cc',
    hex: 0x0099cc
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

export const HOUSE_X_LANES = [
  { id: 'sadaijin', x: -14.0, minX: -17.5, maxX: -10.5 },
  { id: 'fujitsubo', x: -7.5, minX: -10.5, maxX: -5.0 },
  { id: 'genji', x: -1.0, minX: -5.0, maxX: 2.5 },
  { id: 'imperial', x: 5.5, minX: 2.5, maxX: 8.5 },
  { id: 'udaijin', x: 11.0, minX: 8.5, maxX: 13.0 },
  { id: 'uji', x: 15.5, minX: 13.0, maxX: 18.0 }
];

export const REL_STYLES = {
  blood: { label: '血縁（実親子・兄妹）', color: '#0066ff', hex: 0x0066ff, dashed: false },
  romance: { label: '婚姻・恋人・思慕', color: '#e67e00', hex: 0xe67e00, dashed: false },
  secret: { label: '密通・秘密の実子', color: '#dd2222', hex: 0xdd2222, dashed: true, dashSize: 0.7, gapSize: 0.4 },
  adoptive: { label: '養親子・表向きの父', color: '#666666', hex: 0x666666, dashed: true, dashSize: 0.25, gapSize: 0.35 }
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
