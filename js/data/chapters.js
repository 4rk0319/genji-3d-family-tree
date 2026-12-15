import { CHARACTERS } from './characters.js';

// All 54 chapters of The Tale of Genji (源氏物語 五十四帖)
export const CHAPTERS = [
  { num: 1, title: '桐壺', reading: 'きりつぼ', part: 1, desc: '光源氏の誕生、母・桐壺更衣の死、藤壺の入内、元服と葵の上との結婚。', chars: ['kiritsubo_tei', 'kiritsubo_koi', 'kokiden', 'udaijin', 'fujitsubo', 'sadaijin', 'omiya', 'genji', 'suzaku', 'aoi', 'to_no_chujo'] },
  { num: 2, title: '帚木', reading: 'ははきぎ', part: 1, desc: '光源氏と頭中将らが女性論を交わす「雨夜の品定め」。夕顔の昔話が出る。', chars: ['genji', 'to_no_chujo', 'aoi', 'sadaijin', 'fujitsubo', 'yugao'] },
  { num: 3, title: '空蝉', reading: 'うつせみ', part: 1, desc: '中流の女性への関心を深める光源氏。二条院での日々。', chars: ['genji', 'to_no_chujo', 'aoi'] },
  { num: 4, title: '夕顔', reading: 'ゆうがお', part: 1, desc: '六条御息所のもとへ通う途中、頭中将の元恋人・夕顔と結ばれるが、夕顔は急死する。', chars: ['genji', 'yugao', 'rokujo', 'to_no_chujo', 'aoi', 'tamakazura'] },
  { num: 5, title: '若紫', reading: 'わかむらさき', part: 1, desc: '北山で藤壺の姪・紫の上を見初める。藤壺との密通で藤壺が懐妊。', chars: ['genji', 'murasaki', 'fujitsubo', 'shikibukyo', 'kiritsubo_tei', 'aoi', 'to_no_chujo'] },
  { num: 6, title: '末摘花', reading: 'すえつむはな', part: 1, desc: '夕顔を偲びつつ常陸宮の姫君と関わる。頭中将との恋の鞘当てと紫の上の成長。', chars: ['genji', 'murasaki', 'to_no_chujo', 'aoi'] },
  { num: 7, title: '紅葉賀', reading: 'もみじが', part: 1, desc: '光源氏と頭中将の青海波の舞。藤壺が源氏に瓜二つの皇子（冷泉帝）を出産。', chars: ['genji', 'fujitsubo', 'kiritsubo_tei', 'reizei', 'kokiden', 'suzaku', 'murasaki', 'aoi', 'to_no_chujo'] },
  { num: 8, title: '花宴', reading: 'はなのえん', part: 1, desc: '桜の宴の夜、光源氏が右大臣の娘・朧月夜と密かに契りを交わす。', chars: ['genji', 'oborozukiyo', 'udaijin', 'kokiden', 'kiritsubo_tei', 'suzaku', 'fujitsubo', 'to_no_chujo'] },
  { num: 9, title: '葵', reading: 'あおい', part: 1, desc: '朱雀帝即位。車争いの末、六条御息所の生霊に苦しんだ葵の上が夕霧を産み急逝。紫の上と新枕。', chars: ['genji', 'aoi', 'rokujo', 'akikonomu', 'yugiri', 'murasaki', 'sadaijin', 'omiya', 'to_no_chujo', 'kiritsubo_tei', 'suzaku', 'kokiden'] },
  { num: 10, title: '賢木', reading: 'さかき', part: 1, desc: '六条御息所と秋好中宮が伊勢へ下向。桐壺院崩御、藤壺出家。朧月夜との密通が右大臣に発覚。', chars: ['genji', 'rokujo', 'akikonomu', 'kiritsubo_tei', 'fujitsubo', 'suzaku', 'kokiden', 'udaijin', 'oborozukiyo', 'reizei', 'sadaijin', 'to_no_chujo'] },
  { num: 11, title: '花散里', reading: 'はなちるさと', part: 1, desc: '失意の光源氏が、穏やかな人柄の花散里を訪ね心を慰める。', chars: ['genji', 'hanachirusato', 'kiritsubo_tei'] },
  { num: 12, title: '須磨', reading: 'すま', part: 1, desc: '右大臣家の圧迫を受け、光源氏が自ら須磨へ退去。紫の上や頭中将らとの別れ。', chars: ['genji', 'murasaki', 'fujitsubo', 'hanachirusato', 'oborozukiyo', 'suzaku', 'kokiden', 'udaijin', 'sadaijin', 'omiya', 'to_no_chujo', 'yugiri', 'rokujo'] },
  { num: 13, title: '明石', reading: 'あかし', part: 1, desc: '嵐を経て明石へ移った光源氏が明石の君と結ばれる。朱雀帝の召還により帰京。', chars: ['genji', 'akashi_kimi', 'murasaki', 'suzaku', 'kokiden', 'fujitsubo', 'reizei', 'kiritsubo_tei'] },
  { num: 14, title: '澪標', reading: 'みおつくし', part: 1, desc: '冷泉帝が即位。明石の君が姫君（明石の中宮）を出産。六条御息所が秋好中宮を源氏に託し逝去。', chars: ['genji', 'reizei', 'fujitsubo', 'suzaku', 'akashi_kimi', 'akashi_chugu', 'murasaki', 'rokujo', 'akikonomu', 'sadaijin', 'to_no_chujo', 'hanachirusato'] },
  { num: 15, title: '蓬生', reading: 'よもぎう', part: 1, desc: '帰京した光源氏が荒廃した邸で待ち続けた末摘花を再訪し庇護する。', chars: ['genji', 'murasaki', 'hanachirusato'] },
  { num: 16, title: '関屋', reading: 'せきや', part: 1, desc: '石山詣の途中、光源氏が逢坂の関で空蝉の一行と再会する。', chars: ['genji'] },
  { num: 17, title: '絵合', reading: 'えあわせ', part: 1, desc: '光源氏の養女・秋好中宮と頭中将の娘が冷泉帝の後宮で絵合を競い、源氏方が勝利。', chars: ['genji', 'akikonomu', 'reizei', 'fujitsubo', 'suzaku', 'to_no_chujo', 'murasaki'] },
  { num: 18, title: '松風', reading: 'まつかぜ', part: 1, desc: '明石の君が幼い明石の姫君とともに上京し、大堰の山荘に移る。', chars: ['genji', 'akashi_kimi', 'akashi_chugu', 'murasaki', 'hanachirusato'] },
  { num: 19, title: '薄雲', reading: 'うすぐも', part: 1, desc: '明石の姫君を紫の上の養女に迎える。藤壺崩御、冷泉帝が実父は光源氏であると知る。', chars: ['genji', 'fujitsubo', 'reizei', 'murasaki', 'akashi_kimi', 'akashi_chugu', 'akikonomu', 'sadaijin'] },
  { num: 20, title: '朝顔', reading: 'あさがお', part: 1, desc: '光源氏が朝顔の姫君に言い寄り紫の上が不安を抱く。藤壺への追慕。', chars: ['genji', 'murasaki', 'fujitsubo', 'shikibukyo'] },
  { num: 21, title: '少女', reading: 'おとめ', part: 1, desc: '夕霧と頭中将の娘・雲居の雁の幼恋を頭中将が引き裂く。壮麗な六条院が完成。', chars: ['genji', 'yugiri', 'kumoi', 'to_no_chujo', 'omiya', 'murasaki', 'hanachirusato', 'akashi_kimi', 'akikonomu', 'reizei'] },
  { num: 22, title: '玉鬘', reading: 'たまかずら', part: 1, desc: '九州で育った頭中将と夕顔の娘・玉鬘が上京し、光源氏の養女として六条院に入る。', chars: ['genji', 'tamakazura', 'to_no_chujo', 'yugao', 'murasaki', 'hanachirusato', 'akashi_kimi'] },
  { num: 23, title: '初音', reading: 'はつね', part: 1, desc: '六条院の新春。光源氏が紫の上・花散里・玉鬘・明石の君らを訪ね歩く。', chars: ['genji', 'murasaki', 'akashi_chugu', 'akashi_kimi', 'hanachirusato', 'tamakazura'] },
  { num: 24, title: '胡蝶', reading: 'こちょう', part: 1, desc: '六条院の春の船楽。玉鬘に柏木や髭黒ら多くの貴公子が求婚する。', chars: ['genji', 'tamakazura', 'murasaki', 'akikonomu', 'kashiwagi', 'higekuro', 'yugiri'] },
  { num: 25, title: '蛍', reading: 'ほたる', part: 1, desc: '蛍の光に玉鬘の美貌が浮かぶ。光源氏と玉鬘の物語論。', chars: ['genji', 'tamakazura', 'murasaki', 'hanachirusato', 'to_no_chujo'] },
  { num: 26, title: '常夏', reading: 'とこなつ', part: 1, desc: '頭中将が玉鬘の行方を案じる一方、夕霧と雲居の雁の仲をなおも許さない。', chars: ['genji', 'tamakazura', 'to_no_chujo', 'yugiri', 'kumoi', 'kashiwagi'] },
  { num: 27, title: '篝火', reading: 'かがりび', part: 1, desc: '初秋の夜、篝火のもとで光源氏が玉鬘への抑えがたい思いを語る。', chars: ['genji', 'tamakazura', 'yugiri', 'kashiwagi'] },
  { num: 28, title: '野分', reading: 'のわき', part: 1, desc: '激しい台風の朝、夕霧が六条院で見舞いに駆けつけ、紫の上の美しさを垣間見る。', chars: ['yugiri', 'murasaki', 'genji', 'tamakazura', 'akashi_chugu', 'hanachirusato', 'akikonomu', 'omiya'] },
  { num: 29, title: '行幸', reading: 'みゆき', part: 1, desc: '冷泉帝の大原野行幸。光源氏が頭中将に玉鬘が実娘であることを明かす。', chars: ['genji', 'tamakazura', 'to_no_chujo', 'reizei', 'omiya', 'kashiwagi'] },
  { num: 30, title: '藤袴', reading: 'ふじばかま', part: 1, desc: '大宮逝去。夕霧が玉鬘に思いを伝え、柏木や髭黒も求婚を競う。', chars: ['tamakazura', 'yugiri', 'kashiwagi', 'higekuro', 'genji', 'to_no_chujo', 'omiya'] },
  { num: 31, title: '真木柱', reading: 'まきばしら', part: 1, desc: '髭黒が強引に玉鬘を妻に迎える。髭黒の元の正妻（式部卿宮の娘）は実家へ引き取られる。', chars: ['higekuro', 'tamakazura', 'genji', 'to_no_chujo', 'shikibukyo', 'murasaki', 'reizei'] },
  { num: 32, title: '梅枝', reading: 'うめがえ', part: 1, desc: '明石の姫君の東宮（のちの今上帝）入内準備。薫物合せと手本集め。', chars: ['genji', 'akashi_chugu', 'murasaki', 'akashi_kimi', 'kinjo', 'yugiri', 'kumoi', 'to_no_chujo'] },
  { num: 33, title: '藤裏葉', reading: 'ふじのうらば', part: 1, desc: '頭中将が夕霧と雲居の雁の結婚を許諾。明石の姫君入内、光源氏は准太上天皇となり第一部の頂点へ。', chars: ['genji', 'yugiri', 'kumoi', 'to_no_chujo', 'kashiwagi', 'akashi_chugu', 'kinjo', 'akashi_kimi', 'murasaki', 'reizei', 'suzaku'] },
  { num: 34, title: '若菜上', reading: 'わかなじょう', part: 2, desc: '朱雀院の懇願で女三の宮が光源氏の正妻に降嫁。明石の女御が皇子を出産。蹴鞠の日に柏木が女三の宮を垣間見る。', chars: ['genji', 'suzaku', 'onna_san', 'murasaki', 'kashiwagi', 'yugiri', 'akashi_chugu', 'akashi_kimi', 'kinjo', 'oborozukiyo', 'to_no_chujo'] },
  { num: 35, title: '若菜下', reading: 'わかなげ', part: 2, desc: '今上帝即位。紫の上が病に倒れた隙に、柏木と女三の宮が密通し女三の宮が懐妊。光源氏が柏木の手紙を発見する。', chars: ['genji', 'onna_san', 'kashiwagi', 'murasaki', 'suzaku', 'kinjo', 'akashi_chugu', 'ochiba', 'yugiri', 'rokujo', 'to_no_chujo', 'reizei'] },
  { num: 36, title: '柏木', reading: 'かしわぎ', part: 2, desc: '女三の宮が薫を出産し出家。罪悪感に苛まれた柏木は夕霧に後事を託して病死する。', chars: ['kashiwagi', 'onna_san', 'kaoru', 'genji', 'suzaku', 'ochiba', 'yugiri', 'to_no_chujo', 'kumoi'] },
  { num: 37, title: '横笛', reading: 'よこぶえ', part: 2, desc: '柏木の一周忌。夕霧が落葉の宮を訪ね柏木遺愛の横笛を託される。薫の無邪気な成長。', chars: ['yugiri', 'ochiba', 'kumoi', 'kashiwagi', 'genji', 'kaoru', 'onna_san', 'akashi_chugu', 'niou'] },
  { num: 38, title: '鈴虫', reading: 'すずむし', part: 2, desc: '女三の宮の持仏開眼供養と鈴虫の宴。秋好中宮が母・六条御息所の供養を願う。', chars: ['genji', 'onna_san', 'reizei', 'akikonomu', 'rokujo', 'yugiri', 'suzaku'] },
  { num: 39, title: '夕霧', reading: 'ゆうぎり', part: 2, desc: '真面目な夕霧が落葉の宮に強く求愛し妻に迎える。正妻・雲居の雁が激しく嫉妬。', chars: ['yugiri', 'ochiba', 'kumoi', 'genji', 'murasaki', 'to_no_chujo', 'hanachirusato'] },
  { num: 40, title: '御法', reading: 'みのり', part: 2, desc: '病床の紫の上が法華経千部供養を営み、明石の中宮や匂宮に看取られながら逝去する。', chars: ['murasaki', 'genji', 'akashi_chugu', 'niou', 'yugiri', 'hanachirusato', 'akashi_kimi'] },
  { num: 41, title: '幻', reading: 'まぼろし', part: 2, desc: '紫の上を失った光源氏が四季折々の思い出に沈み、出家を決意して物語から退場する。', chars: ['genji', 'murasaki', 'niou', 'kaoru', 'yugiri', 'akashi_chugu', 'akashi_kimi', 'hanachirusato', 'onna_san'] },
  { num: 42, title: '匂宮', reading: 'におうのみや', part: 3, desc: '光源氏没後。出生に疑問を抱く薫と、華やかな皇子・匂宮が並び称される新時代の幕開け。', chars: ['kaoru', 'niou', 'kinjo', 'akashi_chugu', 'onna_san', 'yugiri', 'reizei', 'akikonomu'] },
  { num: 43, title: '紅梅', reading: 'こうばい', part: 3, desc: '頭中将の次男・紅梅大納言が匂宮を娘の婿にと望む。', chars: ['niou', 'kaoru', 'kinjo', 'akashi_chugu', 'to_no_chujo'] },
  { num: 44, title: '竹河', reading: 'たけかわ', part: 3, desc: '髭黒没後の玉鬘一家と、薫や冷泉院をめぐる玉鬘の姫君たちの縁談。', chars: ['tamakazura', 'higekuro', 'kaoru', 'reizei', 'yugiri'] },
  { num: 45, title: '橋姫', reading: 'はしひめ', part: 3, desc: '宇治十帖開始。薫が宇治に隠棲する八の宮のもとへ通い、大君・中君を垣間見る。弁の君から出生の秘密を知る。', chars: ['kaoru', 'hachinomiya', 'oigimi', 'nakanokimi', 'niou', 'kashiwagi', 'onna_san', 'reizei'] },
  { num: 46, title: '椎本', reading: 'しいがもと', part: 3, desc: '匂宮も宇治へ関心を寄せる。八の宮が二人の姫君を薫に託して逝去。', chars: ['hachinomiya', 'oigimi', 'nakanokimi', 'kaoru', 'niou', 'yugiri'] },
  { num: 47, title: '総角', reading: 'あげまき', part: 3, desc: '薫は大君に求愛するも拒まれ、中君を匂宮と結びつける。大君は心労の末に若くして逝去。', chars: ['kaoru', 'oigimi', 'nakanokimi', 'niou', 'akashi_chugu', 'kinjo', 'yugiri'] },
  { num: 48, title: '早蕨', reading: 'さわらび', part: 3, desc: '大君を失った悲しみの中、中君は匂宮に迎えられ宇治を離れて京の二条院へ移る。', chars: ['nakanokimi', 'niou', 'kaoru', 'oigimi', 'hanachirusato'] },
  { num: 49, title: '宿木', reading: 'やどりぎ', part: 3, desc: '匂宮が夕霧の娘（六の君）とも結婚し中君は苦悩。中君は薫に異母妹・浮舟の存在を明かす。', chars: ['kaoru', 'niou', 'nakanokimi', 'ukifune', 'yugiri', 'kinjo', 'akashi_chugu', 'hachinomiya'] },
  { num: 50, title: '東屋', reading: 'あずまや', part: 3, desc: '東国で育った浮舟が上京。二条院で匂宮に言い寄られたため、薫が浮舟を宇治の山荘へ匿う。', chars: ['ukifune', 'kaoru', 'niou', 'nakanokimi', 'hachinomiya'] },
  { num: 51, title: '浮舟', reading: 'うきふね', part: 3, desc: '匂宮が薫を装って宇治へ忍び込み浮舟と契る。薫と匂宮の板挟みになった浮舟は宇治川入水を決意する。', chars: ['ukifune', 'kaoru', 'niou', 'nakanokimi', 'akashi_chugu'] },
  { num: 52, title: '蜻蛉', reading: 'かげろう', part: 3, desc: '浮舟失踪。入水死したと信じた薫と匂宮が深い喪失感に沈み、女君たちを回想する。', chars: ['kaoru', 'niou', 'ukifune', 'nakanokimi', 'akashi_chugu', 'kinjo', 'oigimi'] },
  { num: 53, title: '手習', reading: 'てならい', part: 3, desc: '横川僧都に救われた浮舟が小野の里で記憶を取り戻し、俗世を絶つため出家する。', chars: ['ukifune', 'kaoru', 'niou', 'akashi_chugu'] },
  { num: 54, title: '夢浮橋', reading: 'ゆめのうきはし', part: 3, desc: '浮舟の生存と出家を知った薫が弟を通じて文を送るが、浮舟は面会を拒み物語は余韻を残して幕を閉じる。', chars: ['kaoru', 'ukifune', 'akashi_chugu', 'niou'] }
];

export const charFirstChapter = new Map();
CHARACTERS.forEach(c => charFirstChapter.set(c.id, 99));
CHAPTERS.forEach(ch => {
  ch.chars.forEach(cid => {
    if (ch.num < (charFirstChapter.get(cid) || 99)) {
      charFirstChapter.set(cid, ch.num);
    }
  });
});
