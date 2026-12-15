import { CHARACTERS } from './characters.js';

export const EDGES = [
  // --- 血縁 (blood: 実親子・兄妹) ---
  { source: 'kiritsubo_tei', target: 'genji', type: 'blood', label: '実父→子', directed: true },
  { source: 'kiritsubo_koi', target: 'genji', type: 'blood', label: '実母→子', directed: true },
  { source: 'kiritsubo_tei', target: 'suzaku', type: 'blood', label: '実父→子', directed: true },
  { source: 'kokiden', target: 'suzaku', type: 'blood', label: '実母→子', directed: true },
  { source: 'kiritsubo_tei', target: 'hachinomiya', type: 'blood', label: '実父→第八皇子', directed: true },
  { source: 'kiritsubo_tei', target: 'omiya', type: 'blood', label: '兄妹', directed: false },
  { source: 'fujitsubo', target: 'shikibukyo', type: 'blood', label: '兄妹', directed: false },
  { source: 'udaijin', target: 'kokiden', type: 'blood', label: '実父→娘', directed: true },
  { source: 'udaijin', target: 'oborozukiyo', type: 'blood', label: '実父→娘', directed: true },
  { source: 'sadaijin', target: 'aoi', type: 'blood', label: '実父→娘', directed: true },
  { source: 'omiya', target: 'aoi', type: 'blood', label: '実母→娘', directed: true },
  { source: 'sadaijin', target: 'to_no_chujo', type: 'blood', label: '実父→子', directed: true },
  { source: 'omiya', target: 'to_no_chujo', type: 'blood', label: '実母→子', directed: true },
  { source: 'shikibukyo', target: 'murasaki', type: 'blood', label: '実父→娘', directed: true },
  { source: 'genji', target: 'yugiri', type: 'blood', label: '実父→子', directed: true },
  { source: 'aoi', target: 'yugiri', type: 'blood', label: '実母→子', directed: true },
  { source: 'genji', target: 'akashi_chugu', type: 'blood', label: '実父→娘', directed: true },
  { source: 'akashi_kimi', target: 'akashi_chugu', type: 'blood', label: '実母→娘', directed: true },
  { source: 'rokujo', target: 'akikonomu', type: 'blood', label: '実母→娘', directed: true },
  { source: 'to_no_chujo', target: 'kashiwagi', type: 'blood', label: '実父→長男', directed: true },
  { source: 'to_no_chujo', target: 'kumoi', type: 'blood', label: '実父→娘', directed: true },
  { source: 'to_no_chujo', target: 'tamakazura', type: 'blood', label: '実父→娘', directed: true },
  { source: 'yugao', target: 'tamakazura', type: 'blood', label: '実母→娘', directed: true },
  { source: 'suzaku', target: 'kinjo', type: 'blood', label: '実父→皇子', directed: true },
  { source: 'suzaku', target: 'onna_san', type: 'blood', label: '実父→第三皇女', directed: true },
  { source: 'suzaku', target: 'ochiba', type: 'blood', label: '実父→第二皇女', directed: true },
  { source: 'kinjo', target: 'niou', type: 'blood', label: '実父→第三皇子', directed: true },
  { source: 'akashi_chugu', target: 'niou', type: 'blood', label: '実母→子', directed: true },
  { source: 'hachinomiya', target: 'oigimi', type: 'blood', label: '実父→長女', directed: true },
  { source: 'hachinomiya', target: 'nakanokimi', type: 'blood', label: '実父→次女', directed: true },
  { source: 'hachinomiya', target: 'ukifune', type: 'blood', label: '実父→三女', directed: true },

  // --- 婚姻・恋人・思慕 (romance) ---
  { source: 'kiritsubo_tei', target: 'kiritsubo_koi', type: 'romance', label: '寵愛', directed: false },
  { source: 'kiritsubo_tei', target: 'kokiden', type: 'romance', label: '妃', directed: false },
  { source: 'kiritsubo_tei', target: 'fujitsubo', type: 'romance', label: '中宮', directed: false },
  { source: 'sadaijin', target: 'omiya', type: 'romance', label: '夫妻', directed: false },
  { source: 'genji', target: 'aoi', type: 'romance', label: '正妻', directed: false },
  { source: 'genji', target: 'murasaki', type: 'romance', label: '事実上の正妻', directed: false },
  { source: 'genji', target: 'akashi_kimi', type: 'romance', label: '妻妾', directed: false },
  { source: 'genji', target: 'rokujo', type: 'romance', label: '年上の恋人', directed: false },
  { source: 'genji', target: 'yugao', type: 'romance', label: '恋人', directed: false },
  { source: 'genji', target: 'hanachirusato', type: 'romance', label: '妻妾', directed: false },
  { source: 'genji', target: 'onna_san', type: 'romance', label: '晩年の正妻', directed: false },
  { source: 'to_no_chujo', target: 'yugao', type: 'romance', label: '元恋人', directed: false },
  { source: 'suzaku', target: 'oborozukiyo', type: 'romance', label: '尚侍・寵愛', directed: false },
  { source: 'reizei', target: 'akikonomu', type: 'romance', label: '中宮', directed: false },
  { source: 'kinjo', target: 'akashi_chugu', type: 'romance', label: '中宮', directed: false },
  { source: 'yugiri', target: 'kumoi', type: 'romance', label: '正妻', directed: false },
  { source: 'yugiri', target: 'ochiba', type: 'romance', label: '妻（柏木没後）', directed: false },
  { source: 'kashiwagi', target: 'ochiba', type: 'romance', label: '正妻', directed: false },
  { source: 'higekuro', target: 'tamakazura', type: 'romance', label: '夫妻', directed: false },
  { source: 'kaoru', target: 'oigimi', type: 'romance', label: '思慕（未遂）', directed: false },
  { source: 'niou', target: 'nakanokimi', type: 'romance', label: '夫妻', directed: false },
  { source: 'kaoru', target: 'ukifune', type: 'romance', label: '宇治に匿う', directed: false },
  { source: 'niou', target: 'ukifune', type: 'romance', label: '強引に契る', directed: false },

  // --- 密通・秘密の実子 (secret) ---
  { source: 'genji', target: 'fujitsubo', type: 'secret', label: '密通（義母）', directed: false },
  { source: 'genji', target: 'reizei', type: 'secret', label: '実父（秘密）', directed: true },
  { source: 'fujitsubo', target: 'reizei', type: 'secret', label: '実母', directed: true },
  { source: 'genji', target: 'oborozukiyo', type: 'secret', label: '密通', directed: false },
  { source: 'kashiwagi', target: 'onna_san', type: 'secret', label: '密通', directed: false },
  { source: 'kashiwagi', target: 'kaoru', type: 'secret', label: '実父（秘密）', directed: true },
  { source: 'onna_san', target: 'kaoru', type: 'secret', label: '実母', directed: true },

  // --- 養親子・表向きの父 (adoptive) ---
  { source: 'kiritsubo_tei', target: 'reizei', type: 'adoptive', label: '表向きの父', directed: true },
  { source: 'genji', target: 'kaoru', type: 'adoptive', label: '表向きの父', directed: true },
  { source: 'genji', target: 'akikonomu', type: 'adoptive', label: '養父→養女', directed: true },
  { source: 'genji', target: 'tamakazura', type: 'adoptive', label: '養父→養女', directed: true },
  { source: 'murasaki', target: 'akashi_chugu', type: 'adoptive', label: '養母→養女', directed: true },
  { source: 'hanachirusato', target: 'yugiri', type: 'adoptive', label: '養母→養子', directed: true }
];

export function getNeighbors(charId, visibleRels) {
  const neighbors = new Set([charId]);
  EDGES.forEach(e => {
    if (!visibleRels[e.type]) return;
    if (e.source === charId) neighbors.add(e.target);
    if (e.target === charId) neighbors.add(e.source);
  });
  return neighbors;
}

// Compute minimal connecting subgraph (BFS shortest paths between all pairs in ids)
export function computeCompareSubgraph(ids, visibleRels) {
  if (!ids || ids.length < 2) return null;
  const nodeSet = new Set(ids);

  function buildAdj(useRelFilter) {
    const adj = new Map();
    CHARACTERS.forEach(c => adj.set(c.id, []));
    EDGES.forEach(e => {
      if (useRelFilter && !visibleRels[e.type]) return;
      adj.get(e.source).push(e.target);
      adj.get(e.target).push(e.source);
    });
    return adj;
  }

  function bfsPath(adj, start, goal) {
    const queue = [[start]];
    const visited = new Set([start]);
    while (queue.length > 0) {
      const path = queue.shift();
      const curr = path[path.length - 1];
      if (curr === goal) return path;
      for (const nxt of (adj.get(curr) || [])) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push([...path, nxt]);
        }
      }
    }
    return null;
  }

  const adjFiltered = buildAdj(true);
  const adjAll = buildAdj(false);

  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      let p = bfsPath(adjFiltered, ids[i], ids[j]);
      if (!p) p = bfsPath(adjAll, ids[i], ids[j]);
      if (p) p.forEach(n => nodeSet.add(n));
    }
  }
  return nodeSet;
}
