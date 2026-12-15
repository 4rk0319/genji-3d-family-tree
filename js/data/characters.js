import { GEN_Y } from './palette.js';

// Grounded genealogical dataset (35 nodes)
// Meaningful 3D coordinates:
//   X: House / Faction lane (左: 左大臣家 -> 藤壺系 -> 光源氏 -> 皇室 -> 右大臣家 -> 右: 宇治)
//   Y: Generation (上: 親世代 -> 光源氏世代 -> 子世代 -> 下: 孫世代)
//   Z: Primary Story Era (奥 Z<0: 第一部/宮廷 -> 中央 Z≈0: 第二部/六条院 -> 手前 Z>0: 第三部/宇治十帖)
export const CHARACTERS = [
  // --- 親世代 (Y = 12.5) ---
  { id: 'sadaijin', name: '左大臣', reading: 'さだいじん', aliases: ['太政大臣'], house: 'sadaijin', gen: 1, parts: [1], major: false, diedAt: 19, pos: [-15.5, GEN_Y[1], -5.5], bio: '葵の上・頭中将の父。光源氏を娘の婿として迎え、強力な政治的後見人となった。' },
  { id: 'omiya', name: '大宮', reading: 'おおみや', aliases: ['三条の大宮'], house: 'sadaijin', gen: 1, parts: [1, 2], major: false, diedAt: 30, pos: [-12.0, GEN_Y[1], -2.5], bio: '桐壺帝の妹で左大臣の正妻。葵の上・頭中将の母。夕霧を幼少期から養育した。' },
  { id: 'shikibukyo', name: '式部卿宮', reading: 'しきぶきょうのみや', aliases: ['兵部卿宮'], house: 'fujitsubo', gen: 1, parts: [1, 2], major: false, pos: [-9.0, GEN_Y[1], -2.0], bio: '藤壺中宮の兄、紫の上の実父（旧称・兵部卿宮）。髭黒の元の正妻の父でもある。' },
  { id: 'fujitsubo', name: '藤壺中宮', reading: 'ふじつぼのちゅうぐう', aliases: ['輝く日の宮', '入道宮'], house: 'fujitsubo', gen: 1, parts: [1], major: true, renouncedAt: 10, diedAt: 19, pos: [-6.5, GEN_Y[1], -6.5], bio: '桐壺帝の妃で光源氏の義母。桐壺更衣に生き写しで、光源氏と密通し冷泉帝を産む。紫の上の叔母。' },
  { id: 'kiritsubo_koi', name: '桐壺更衣', reading: 'きりつぼのこうい', aliases: ['更衣'], house: 'imperial', gen: 1, parts: [1], major: false, diedAt: 1, pos: [2.5, GEN_Y[1], -8.0], bio: '光源氏の実母。桐壺帝の深い寵愛を受けたが、弘徽殿女御ら周囲の嫉妬に苦しみ病死した。' },
  { id: 'kiritsubo_tei', name: '桐壺帝', reading: 'きりつぼてい', aliases: ['桐壺院'], house: 'imperial', gen: 1, parts: [1], major: true, diedAt: 10, pos: [5.5, GEN_Y[1], -6.5], bio: '光源氏・朱雀帝・宇治八の宮らの父。桐壺更衣を溺愛し、その死後に酷似する藤壺を入内させた。表向きは冷泉帝の父。' },
  { id: 'kokiden', name: '弘徽殿女御', reading: 'こきでんのにょうご', aliases: ['弘徽殿大后', '二条の大后'], house: 'udaijin', gen: 1, parts: [1], major: false, pos: [9.5, GEN_Y[1], -6.5], bio: '右大臣の長女で桐壺帝の妃、朱雀帝の母。光源氏と左大臣家を激しく敵視し、政権を握った。' },
  { id: 'udaijin', name: '右大臣', reading: 'うだいじん', aliases: ['二条の大臣'], house: 'udaijin', gen: 1, parts: [1], major: false, pos: [12.5, GEN_Y[1], -5.5], bio: '弘徽殿女御・朧月夜の父。朱雀帝の外祖父として権勢を振るい、左大臣・光源氏と対立した。' },

  // --- 光源氏世代 (Y = 4.2) ---
  { id: 'higekuro', name: '髭黒', reading: 'ひげくろ', aliases: ['髭黒の大将', '右大将'], house: 'sadaijin', gen: 2, parts: [2], major: false, diedAt: 44, pos: [-16.5, GEN_Y[2], 2.0], bio: '強引な求婚の末に玉鬘を妻に迎えた貴族。元の正妻は式部卿宮の娘（紫の上の異母姉）。' },
  { id: 'to_no_chujo', name: '頭中将', reading: 'とうのちゅうじょう', aliases: ['内大臣', '太政大臣', '致仕の大臣'], house: 'sadaijin', gen: 2, parts: [1, 2], major: true, pos: [-14.0, GEN_Y[2], -2.0], bio: '左大臣と大宮の子（葵の上の兄）。光源氏の親友かつライバル。柏木・雲居の雁・玉鬘らの父（のちに太政大臣）。' },
  { id: 'aoi', name: '葵の上', reading: 'あおいのうえ', aliases: ['大殿の君'], house: 'sadaijin', gen: 2, parts: [1], major: false, diedAt: 9, pos: [-11.5, GEN_Y[2], -5.5], bio: '左大臣と大宮の娘。光源氏の最初の正妻。長男・夕霧を出産した直後、六条御息所の生霊に苦しみ早世した。' },
  { id: 'murasaki', name: '紫の上', reading: 'むらさきのうえ', aliases: ['若紫', '紫の君', '二条の君'], house: 'fujitsubo', gen: 2, parts: [1, 2], major: true, diedAt: 40, pos: [-7.5, GEN_Y[2], -1.5], bio: '式部卿宮の娘で藤壺の姪。幼少期から光源氏に育てられ事実上の正妻となる。明石の中宮を養女として育てた。' },
  { id: 'rokujo', name: '六条御息所', reading: 'ろくじょうのみやすどころ', aliases: ['御息所', '六条の女'], house: 'genji', gen: 2, parts: [1], major: false, renouncedAt: 14, diedAt: 14, pos: [-4.0, GEN_Y[2], -7.0], bio: '前東宮妃で秋好中宮の母。教養高く誇り高いが、光源氏への嫉妬から生霊となって葵の上らを苦しめた。' },
  { id: 'yugao', name: '夕顔', reading: 'ゆうがお', aliases: ['五条の女'], house: 'genji', gen: 2, parts: [1], major: false, diedAt: 4, pos: [-4.0, GEN_Y[2], -3.5], bio: '頭中将との間に玉鬘をもうけた後、光源氏と熱愛するが、物の怪に取り憑かれ急死した。' },
  { id: 'genji', name: '光源氏', reading: 'ひかるげんじ', aliases: ['光る君', '六条院', '准太上天皇', '源氏の君'], house: 'genji', gen: 2, parts: [1, 2], major: true, renouncedAt: 41, diedAt: 42, pos: [0.0, GEN_Y[2], -1.5], bio: '物語の主人公。桐壺帝と桐壺更衣の子。藤壺との密通で冷泉帝をもうけ、晩年は女三の宮と柏木の密通によって自らと同じ宿命を味わう。' },
  { id: 'hanachirusato', name: '花散里', reading: 'はなちるさと', aliases: ['東の院の君'], house: 'genji', gen: 2, parts: [1, 2], major: false, pos: [-1.5, GEN_Y[2], 2.5], bio: '控えめで穏やかな人柄で光源氏から厚く信頼された女性。葵の上の没後、夕霧の養母を務めた。' },
  { id: 'akashi_kimi', name: '明石の君', reading: 'あかしのきみ', aliases: ['明石の上', '明石の御方'], house: 'genji', gen: 2, parts: [1, 2], major: false, pos: [2.0, GEN_Y[2], 2.0], bio: '光源氏が須磨・明石に退去した際に出会った女性。明石の中宮の実母で、のちに六条院に迎えられた。' },
  { id: 'suzaku', name: '朱雀帝', reading: 'すざくてい', aliases: ['朱雀院'], house: 'imperial', gen: 2, parts: [1, 2], major: true, renouncedAt: 34, pos: [6.0, GEN_Y[2], -3.0], bio: '桐壺帝と弘徽殿女御の子（光源氏の異母兄）。今上帝・落葉の宮・女三の宮の父。晩年、愛娘の女三の宮を光源氏に託した。' },
  { id: 'oborozukiyo', name: '朧月夜', reading: 'おぼろづきよ', aliases: ['尚侍', '朧月夜の尚侍'], house: 'udaijin', gen: 2, parts: [1, 2], major: false, renouncedAt: 35, pos: [11.0, GEN_Y[2], -3.5], bio: '右大臣の娘。朱雀帝への入内予定だったが光源氏と密通し、発覚したことが光源氏の須磨退去の契機となった。' },
  { id: 'hachinomiya', name: '宇治八の宮', reading: 'うじはちのみや', aliases: ['八の宮', '俗聖'], house: 'uji', gen: 2, parts: [3], major: true, diedAt: 46, pos: [15.5, GEN_Y[2], 7.5], bio: '桐壺帝の第八皇子（光源氏の異母弟）。政争に敗れ宇治に隠棲。大君・中君・浮舟の父で、薫を師として導いた。' },

  // --- 子世代 (Y = -4.2) ---
  { id: 'tamakazura', name: '玉鬘', reading: 'たまかずら', aliases: ['玉鬘の尚侍', '尚侍'], house: 'sadaijin', gen: 3, parts: [1, 2], major: false, pos: [-16.0, GEN_Y[3], 1.5], bio: '頭中将と夕顔の娘。九州で育ったのち光源氏の養女として六条院に入り、多くの求婚者の中から髭黒の妻となった。' },
  { id: 'kumoi', name: '雲居の雁', reading: 'くもいのかり', aliases: ['三条の君'], house: 'sadaijin', gen: 3, parts: [1, 2], major: false, pos: [-13.5, GEN_Y[3], -1.5], bio: '頭中将の娘。従兄弟である夕霧と幼少期から相思相愛となり正妻となる。' },
  { id: 'kashiwagi', name: '柏木', reading: 'かしわぎ', aliases: ['衛門督', '右衛門督'], house: 'sadaijin', gen: 3, parts: [2], major: true, diedAt: 36, pos: [-11.0, GEN_Y[3], 2.5], bio: '頭中将の長男。女三の宮への抑えがたい思慕から密通し、実子・薫をもうけるが、光源氏への畏怖と罪悪感から病死した。' },
  { id: 'akikonomu', name: '秋好中宮', reading: 'あきこのむちゅうぐう', aliases: ['梅壺の女御', '斎宮の女御'], house: 'genji', gen: 3, parts: [1, 2], major: false, pos: [-3.5, GEN_Y[3], -4.5], bio: '六条御息所の娘。光源氏の養女として冷泉帝に入内し中宮となった。' },
  { id: 'yugiri', name: '夕霧', reading: 'ゆうぎり', aliases: ['夕霧の大将', '左大臣'], house: 'genji', gen: 3, parts: [1, 2, 3], major: true, pos: [-1.0, GEN_Y[3], 2.5], bio: '光源氏と葵の上の長男。真面目な性格で幼馴染の雲居の雁を正妻とするが、後に柏木未亡人の落葉の宮も妻に迎えた。' },
  { id: 'akashi_chugu', name: '明石の中宮', reading: 'あかしのちゅうぐう', aliases: ['明石の姫君', '明石の女御'], house: 'genji', gen: 3, parts: [1, 2, 3], major: true, pos: [2.0, GEN_Y[3], 2.0], bio: '光源氏と明石の君の娘。紫の上の養女として育てられ今上帝に入内。匂宮の母となり光源氏の栄華を決定づけた。' },
  { id: 'reizei', name: '冷泉帝', reading: 'れいぜいてい', aliases: ['冷泉院'], house: 'imperial', gen: 3, parts: [1, 2], major: true, pos: [3.8, GEN_Y[3], -5.5], bio: '表向きは桐壺帝の第十皇子だが、実は光源氏と藤壺中宮の密通による実子。即位後に真実を知る。' },
  { id: 'ochiba', name: '落葉の宮', reading: 'おちばのみや', aliases: ['二の宮', '一条の宮'], house: 'imperial', gen: 3, parts: [2], major: false, pos: [4.5, GEN_Y[3], 0.0], bio: '朱雀帝の第二皇女。柏木の妻となったが、柏木の死後に夕霧の熱心な求愛を受け妻となった。' },
  { id: 'kinjo', name: '今上帝', reading: 'きんじょうてい', aliases: ['東宮'], house: 'imperial', gen: 3, parts: [2, 3], major: false, pos: [6.5, GEN_Y[3], 3.0], bio: '朱雀帝の皇子。明石の中宮を后に迎え、匂宮らの父となった。' },
  { id: 'onna_san', name: '女三の宮', reading: 'おんなさんのみや', aliases: ['入道の宮', '三条の宮'], house: 'imperial', gen: 3, parts: [2], major: true, renouncedAt: 36, pos: [7.5, GEN_Y[3], -1.0], bio: '朱雀帝の第三皇女。光源氏の晩年の正妻として六条院に降嫁するが、柏木と密通して薫を産み出家した。' },
  { id: 'oigimi', name: '宇治の大君', reading: 'うじのおおいぎみ', aliases: ['大君', '宇治の姉宮'], house: 'uji', gen: 3, parts: [3], major: true, diedAt: 47, pos: [13.5, GEN_Y[3], 7.5], bio: '宇治八の宮の長女。父の遺言を守り薫の求愛を拒み続け、妹・中君の行く末を案じながら若くして世を去った。' },
  { id: 'nakanokimi', name: '宇治の中君', reading: 'うじのなかのきみ', aliases: ['中君', '二条院の君'], house: 'uji', gen: 3, parts: [3], major: true, pos: [16.8, GEN_Y[3], 7.5], bio: '宇治八の宮の次女。薫の仲介で匂宮と結ばれ二条院に迎えられる。異母妹・浮舟を案じた。' },
  { id: 'ukifune', name: '浮舟', reading: 'うきふね', aliases: ['手習の君', '宇治の女君'], house: 'uji', gen: 3, parts: [3], major: true, renouncedAt: 53, pos: [15.2, GEN_Y[3], 10.5], bio: '宇治八の宮と女房・中将の君の娘（大君・中君の異母妹）。薫と匂宮の二人に愛され苦悩の末に宇治川入水を図り、のちに救われ出家した。' },

  // --- 孫世代 (Y = -12.5) ---
  { id: 'kaoru', name: '薫', reading: 'かおる', aliases: ['薫の君', '薫中将', '薫大将'], house: 'uji', gen: 4, parts: [2, 3], major: true, pos: [4.5, GEN_Y[4], 8.0], bio: '宇治十帖の主人公。表向きは光源氏と女三の宮の子だが、実は柏木と女三の宮の不義の子。出生の秘密に悩み仏道へ傾倒する。' },
  { id: 'niou', name: '匂宮', reading: 'におうのみや', aliases: ['匂兵部卿宮', '兵部卿宮'], house: 'uji', gen: 4, parts: [3], major: true, pos: [11.5, GEN_Y[4], 8.0], bio: '今上帝と明石の中宮の第三皇子（光源氏の孫）。華やかで情熱的な貴公子。中君を妻とし、さらに浮舟にも言い寄った。' }
];

export const charMap = new Map(CHARACTERS.map(c => [c.id, c]));

export function getCharacterLifeStatus(char, chapterNum) {
  if (!chapterNum || chapterNum <= 0) return 'active';
  if (char.diedAt && chapterNum >= char.diedAt) return 'deceased';
  if (char.renouncedAt && chapterNum >= char.renouncedAt) return 'renounced';
  return 'active';
}

export const BEGINNER_IDS = new Set([
  'kiritsubo_tei', 'fujitsubo', 'genji', 'murasaki', 'aoi', 'to_no_chujo',
  'reizei', 'akashi_chugu', 'onna_san', 'kashiwagi', 'kaoru', 'niou', 'ukifune'
]);

export const SECRET_NODES = new Set([
  'kiritsubo_tei', 'fujitsubo', 'genji', 'reizei', 'oborozukiyo',
  'suzaku', 'onna_san', 'kashiwagi', 'kaoru'
]);

export const CHAR_ROLES = {
  kiritsubo_tei: '光源氏の父・物語の出発点となる帝',
  kiritsubo_koi: '光源氏の亡き実母',
  kokiden: '朱雀帝の母・光源氏の政敵',
  udaijin: '右大臣派のトップ・光源氏の政敵',
  fujitsubo: '光源氏の義母・禁断の恋の相手',
  shikibukyo: '紫の上の実父・藤壺の兄',
  sadaijin: '光源氏の強力な後ろ盾（義父）',
  omiya: '桐壺帝の妹・葵の上と頭中将の母',
  genji: '前半の主人公・絶世の美男子',
  suzaku: '光源氏の異母兄・女三の宮の父',
  oborozukiyo: '敵陣営の姫・源氏との密通が追放の原因に',
  murasaki: '光源氏の最愛のパートナー（事実上の正妻）',
  aoi: '光源氏の最初の正妻・夕霧の母',
  to_no_chujo: '光源氏の親友兼ライバル・柏木の父',
  yugao: '儚く急逝した恋人・玉鬘の母',
  higekuro: '玉鬘を強引に妻にした貴族',
  akashi_kimi: '地方で出会った女性・明石の中宮の実母',
  rokujo: '誇り高き年上の恋人・嫉妬で生霊に',
  hanachirusato: '穏やかな心の支え・夕霧の養母',
  hachinomiya: '宇治に隠棲した皇子・宇治三姉妹の父',
  reizei: '表は源氏の弟・実は源氏と藤壺の子',
  akikonomu: '六条御息所の娘・源氏の養女で冷泉帝の后',
  kinjo: '朱雀帝の皇子・明石の中宮の夫で匂宮の父',
  akashi_chugu: '光源氏の娘・天皇の后となり栄華を築く',
  onna_san: '光源氏の晩年の正妻・柏木と密通し薫を産む',
  ochiba: '柏木の妻・のち夕霧の妻となる皇女',
  kashiwagi: '頭中将の長男・女三の宮と密通した薫の実父',
  yugiri: '光源氏の真面目な長男',
  kumoi: '頭中将の娘・夕霧と結ばれた幼馴染',
  tamakazura: '頭中将と夕顔の娘・光源氏の養女',
  oigimi: '宇治の長女・薫の愛を拒み早世',
  nakanokimi: '宇治の次女・匂宮の妻',
  ukifune: '宇治の三女・薫と匂宮の板挟みになるヒロイン',
  kaoru: '後半（宇治十帖）の主人公・実は柏木の子',
  niou: '光源氏の孫・恋多き華やかな皇子'
};

export const CHAR_TRIVIA = {
  genji: '「光源氏」は本名ではなく「キラキラした源さん」というあだ名。物語中で本名は一度も明かされない。',
  kiritsubo_tei: '冷泉帝が光源氏にそっくりなのに「美男同士だから似るよね」と最後まで密通に気づかなかった。',
  fujitsubo: '桐壺帝の寵愛を受けた美貌の妃で、世間からは光源氏の「光る君」に対して「輝く日の宮」と呼ばれた。',
  suzaku: '光源氏の才能に嫉妬する母・弘徽殿女御に押されがちだったが、本人は温厚で弟・源氏を深く気にかけていた。',
  murasaki: '源氏が鼻の赤い末摘花をからかって自分の鼻に紅を塗った際、一緒になって笑い合うお茶目な一面もあった。',
  aoi: '葵祭の見物で六条御息所の牛車と場所争い（「車争い」）を起こしたことが、後に生霊に苦しめられる引き金になった。',
  to_no_chujo: '光源氏と好色な老女・源典侍をだしにしてふざけ合い、屏風の裏で鉢合わせするコメディ回がある。',
  oborozukiyo: '「朧月夜に似るものはなき」と口ずさみながら歩いていたところを酔った光源氏に袖を掴まれたのが出会い。',
  akashi_kimi: '身分差をわきまえつつも誇り高く、娘（明石の中宮）の将来のために涙をのんで紫の上のもとへ託した。',
  rokujo: '自分の意思とは無関係に魂が抜け出して生霊になり、目が覚めると自分の衣服から魔除けの芥子（けし）の匂いがして戦慄した。',
  hanachirusato: '六条院の「夏の町」の女主人として、夕霧の養育や衣装の仕立てまで実務を一手に担った頼れる存在。',
  higekuro: '玉鬘のもとへ出かけようとしたとき、錯乱した元の正妻から香炉の灰を頭から浴びせられた。',
  reizei: '夜居の僧都から自分が光源氏の実子だと聞かされた際、光源氏に帝位を譲ろうとしたことさえある。',
  akikonomu: '幼くして母と伊勢へ下った元斎宮で、「秋の紅葉」を愛でたことから「秋好中宮」と呼ばれる。',
  kashiwagi: '女三の宮を見初めたきっかけは唐猫が御簾を巻き上げたこと。その後、恋しすぎてその猫を譲り受けて溺愛する。',
  yugiri: '「まめ人（超真面目）」の代名詞だったが、結局は親友の未亡人・落葉の宮に猛アタックして正妻を激怒させた。',
  kumoi: '幼馴染の夕霧とようやく結婚できたが、のちに夕霧が落葉の宮へ心変わりすると実家へ帰ってしまう激しい一面も見せた。',
  tamakazura: '九州から上京した際に長谷寺で昔の乳母と再会し、その後は求婚者が殺到する六条院のヒロインとなった。',
  hachinomiya: '「俗聖」と呼ばれるほど仏道に励んだが、女房に生ませた浮舟は我が子と認めず追い出している。',
  oigimi: '父の「軽々しく結婚するな」という遺言を文字通り守り抜き、薫の誠実な求婚すら最後まで拒み通した。',
  nakanokimi: '薫の仲介で匂宮と結ばれたものの、匂宮の浮気心に苦しみ一時は宇治へ帰りたいと思い詰めた。',
  kaoru: '生まれつき体から素晴らしい香りが漂う体質で、夜に隠れていても香りで気づかれてしまうほど。',
  niou: '薫の天然の体香に張り合うため、衣装に毎日たっぷりお香を焚きしめていた努力家。',
  ukifune: '匂宮が暗闇で「薫のふり」をして宇治の山荘に忍び込んだことで、2人の板挟み地獄が始まった。'
};
