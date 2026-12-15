// CUD-accessible Okabe-Ito palette, relationship line styles, and generation metadata

export const HOUSES = {
  imperial: {
    id: 'imperial',
    name: '皇室・桐壺系',
    color: '#0072B2',
    hex: 0x0072B2,
    light: '#38BDF8'
  },
  genji: {
    id: 'genji',
    name: '光源氏・六条院',
    color: '#E69F00',
    hex: 0xE69F00,
    light: '#FBBF24'
  },
  sadaijin: {
    id: 'sadaijin',
    name: '左大臣・頭中将家',
    color: '#009E73',
    hex: 0x009E73,
    light: '#34D399'
  },
  udaijin: {
    id: 'udaijin',
    name: '右大臣家',
    color: '#D55E00',
    hex: 0xD55E00,
    light: '#FB923C'
  },
  fujitsubo: {
    id: 'fujitsubo',
    name: '藤壺・式部卿宮家',
    color: '#CC79A7',
    hex: 0xCC79A7,
    light: '#F472B6'
  },
  uji: {
    id: 'uji',
    name: '宇治八の宮・次世代',
    color: '#56B4E9',
    hex: 0x56B4E9,
    light: '#7DD3FC'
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
  blood: { label: '血縁（実親子・兄妹）', color: '#38BDF8', hex: 0x38BDF8, dashed: false },
  romance: { label: '婚姻・恋人・思慕', color: '#F59E0B', hex: 0xF59E0B, dashed: false },
  secret: { label: '密通・秘密の実子', color: '#E879F9', hex: 0xE879F9, dashed: true, dashSize: 0.7, gapSize: 0.4 },
  adoptive: { label: '養親子・表向きの父', color: '#94A3B8', hex: 0x94A3B8, dashed: true, dashSize: 0.25, gapSize: 0.35 }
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
