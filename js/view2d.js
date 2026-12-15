import { HOUSES, HOUSE_ORDER, REL_STYLES, GEN_SHORT_NAMES } from './data/palette.js';
import { getCharacterLifeStatus } from './data/characters.js';
import { EDGES, getNeighbors } from './data/edges.js';
import { state } from './state.js';

export function initView2D({ container, svg, fitBtn, onSelectCharacter, onClearSelection }) {
  const planePanZoom = { x: 0, y: 0, w: 1200, h: 720, dragging: false, startX: 0, startY: 0, moved: 0 };
  let lastActiveChars = [];
  let lastTotalW = 860;
  const CONTENT_H = 660;

  function applyPlaneViewBox() {
    svg.setAttribute('viewBox', `${planePanZoom.x.toFixed(1)} ${planePanZoom.y.toFixed(1)} ${planePanZoom.w.toFixed(1)} ${planePanZoom.h.toFixed(1)}`);
  }

  function fit2DView(contentW) {
    const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    const minW = Math.max(contentW || 860, 760);
    const w = Math.max(minW, CONTENT_H * aspect);
    const rightOffset = (window.innerWidth >= 768 && state.dockOpen) ? 140 : 0;
    planePanZoom.w = w;
    planePanZoom.h = w / aspect;
    planePanZoom.x = ((contentW || 860) - w) / 2 + rightOffset;
    planePanZoom.y = 320 - planePanZoom.h / 2;
    applyPlaneViewBox();
  }

  function render2DTree(activeChars = lastActiveChars) {
    lastActiveChars = activeChars;
    const activeSet = new Set(activeChars.map(c => c.id));
    const selNeighbors = state.selectedId ? getNeighbors(state.selectedId, state.visibleRels, state.neighborHops) : null;

    const CARD_W = 136;
    const CARD_H = 48;
    const MIN_GAP_X = 160;
    const GEN_ROW_Y = { 1: 95, 2: 245, 3: 395, 4: 545 };

    // Sort by meaningful house order + 3D X-coordinate, then place along meaningful X axis
    const byGen = { 1: [], 2: [], 3: [], 4: [] };
    activeChars.forEach(c => byGen[c.gen].push(c));
    Object.values(byGen).forEach(arr => {
      arr.sort((a, b) => (HOUSE_ORDER[a.house] - HOUSE_ORDER[b.house]) || (a.pos[0] - b.pos[0]));
    });

    const activeGens = [1, 2, 3, 4].filter(g => byGen[g].length > 0);
    const SCALE_X = 46; // maps 3D X (-16.5..+16.8) into ~1530px genealogical span
    const pos2d = new Map();

    // Resolve horizontal overlaps per generation row while preserving house-column alignment
    let minX = Infinity;
    let maxX = -Infinity;
    activeGens.forEach(g => {
      const arr = byGen[g];
      const xs = arr.map(c => c.pos[0] * SCALE_X);
      for (let i = 1; i < xs.length; i++) {
        if (xs[i] - xs[i - 1] < MIN_GAP_X) {
          xs[i] = xs[i - 1] + MIN_GAP_X;
        }
      }
      // Re-center row shift relative to ideal target positions
      const idealAvg = arr.reduce((s, c) => s + c.pos[0] * SCALE_X, 0) / Math.max(arr.length, 1);
      const actualAvg = xs.reduce((s, v) => s + v, 0) / Math.max(xs.length, 1);
      const shift = idealAvg - actualAvg;
      for (let i = 0; i < arr.length; i++) {
        xs[i] += shift;
        if (i > 0 && xs[i] - xs[i - 1] < MIN_GAP_X) xs[i] = xs[i - 1] + MIN_GAP_X;
        minX = Math.min(minX, xs[i]);
        maxX = Math.max(maxX, xs[i]);
      }
      arr.forEach((c, idx) => {
        pos2d.set(c.id, { x: xs[idx], y: GEN_ROW_Y[g] });
      });
    });

    if (!Number.isFinite(minX)) { minX = -300; maxX = 300; }
    const PAD_LEFT = 150;
    const PAD_RIGHT = 130;
    const contentSpan = Math.max(520, maxX - minX);
    const totalW = Math.max(820, contentSpan + PAD_LEFT + PAD_RIGHT);
    const shiftX = PAD_LEFT - minX + (totalW - PAD_LEFT - PAD_RIGHT - contentSpan) / 2;
    pos2d.forEach(p => { p.x += shiftX; });
    lastTotalW = totalW;

    const ns = 'http://www.w3.org/2000/svg';
    svg.innerHTML = '';

    const defs = document.createElementNS(ns, 'defs');
    Object.entries(REL_STYLES).forEach(([k, st]) => {
      const marker = document.createElementNS(ns, 'marker');
      marker.setAttribute('id', `arrow-2d-${k}`);
      marker.setAttribute('viewBox', '0 0 10 10');
      marker.setAttribute('refX', '8');
      marker.setAttribute('refY', '5');
      marker.setAttribute('markerWidth', '6');
      marker.setAttribute('markerHeight', '6');
      marker.setAttribute('orient', 'auto-start-reverse');
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', 'M 0 1.5 L 9 5 L 0 8.5 z');
      p.setAttribute('fill', st.color);
      marker.appendChild(p);
      defs.appendChild(marker);
    });
    svg.appendChild(defs);

    // House column headers (meaningful left-to-right organization)
    const houseBounds = new Map();
    activeChars.forEach(c => {
      const p = pos2d.get(c.id);
      if (!p) return;
      if (!houseBounds.has(c.house)) {
        houseBounds.set(c.house, { min: p.x, max: p.x });
      } else {
        const b = houseBounds.get(c.house);
        b.min = Math.min(b.min, p.x);
        b.max = Math.max(b.max, p.x);
      }
    });

    Object.values(HOUSES)
      .sort((a, b) => HOUSE_ORDER[a.id] - HOUSE_ORDER[b.id])
      .forEach((h) => {
        const b = houseBounds.get(h.id);
        if (!b) return;
        const cx = (b.min + b.max) / 2;
        const bar = document.createElementNS(ns, 'rect');
        bar.setAttribute('x', String(cx - 32));
        bar.setAttribute('y', '22');
        bar.setAttribute('width', '64');
        bar.setAttribute('height', '4');
        bar.setAttribute('rx', '2');
        bar.setAttribute('fill', h.color);
        svg.appendChild(bar);

        const hTxt = document.createElementNS(ns, 'text');
        hTxt.setAttribute('x', String(cx));
        hTxt.setAttribute('y', '42');
        hTxt.setAttribute('text-anchor', 'middle');
        hTxt.setAttribute('fill', '#404040');
        hTxt.setAttribute('font-size', '11');
        hTxt.setAttribute('font-weight', '700');
        hTxt.textContent = h.shortName;
        svg.appendChild(hTxt);
      });

    // Generation guide lines
    activeGens.forEach(g => {
      const y = GEN_ROW_Y[g];
      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', '36');
      line.setAttribute('x2', String(totalW - 36));
      line.setAttribute('y1', String(y));
      line.setAttribute('y2', String(y));
      line.setAttribute('stroke', '#d4d4d4');
      line.setAttribute('stroke-dasharray', '4,4');
      svg.appendChild(line);

      const gText = document.createElementNS(ns, 'text');
      gText.setAttribute('x', '42');
      gText.setAttribute('y', String(y - 32));
      gText.setAttribute('fill', '#404040');
      gText.setAttribute('font-size', '11');
      gText.setAttribute('font-weight', '600');
      gText.setAttribute('font-family', "'Noto Serif JP', serif");
      gText.textContent = GEN_SHORT_NAMES[g];
      svg.appendChild(gText);
    });

    const activeEdges = EDGES.filter(e =>
      state.visibleRels[e.type] && activeSet.has(e.source) && activeSet.has(e.target)
    );
    const showEdgeLabels = activeChars.length <= 16 || Boolean(state.selectedId);

    activeEdges.forEach((e, idx) => {
      const p1 = pos2d.get(e.source);
      const p2 = pos2d.get(e.target);
      if (!p1 || !p2) return;

      const st = REL_STYLES[e.type];
      const isSameGen = Math.abs(p1.y - p2.y) < 10;
      let d = '';
      const labelX = (p1.x + p2.x) / 2;
      let labelY = (p1.y + p2.y) / 2;

      if (isSameGen) {
        const dir = (idx % 2 === 0 ? -1 : 1);
        const arcH = 42 + (idx % 3) * 14;
        const sy = p1.y + (dir < 0 ? -CARD_H / 2 : CARD_H / 2);
        const ty = p2.y + (dir < 0 ? -CARD_H / 2 : CARD_H / 2);
        const cy = sy + dir * arcH;
        d = `M ${p1.x} ${sy} Q ${(p1.x + p2.x) / 2} ${cy}, ${p2.x} ${ty}`;
        labelY = (sy + cy) / 2;
      } else {
        const sy = p1.y < p2.y ? p1.y + CARD_H / 2 : p1.y - CARD_H / 2;
        const ty = p1.y < p2.y ? p2.y - CARD_H / 2 - 4 : p2.y + CARD_H / 2 + 4;
        const midY = (sy + ty) / 2 + ((idx % 3) - 1) * 10;
        d = `M ${p1.x} ${sy} C ${p1.x} ${midY}, ${p2.x} ${midY}, ${p2.x} ${ty}`;
        labelY = 0.125 * (sy + ty) + 0.75 * midY;
      }

      const touchesSel = state.selectedId && (e.source === state.selectedId || e.target === state.selectedId);
      const touchesTwoHop = state.selectedId && state.neighborHops === 2 && selNeighbors && selNeighbors.all.has(e.source) && selNeighbors.all.has(e.target);

      const pathEl = document.createElementNS(ns, 'path');
      pathEl.setAttribute('d', d);
      pathEl.setAttribute('fill', 'none');
      pathEl.setAttribute('stroke', st.color);
      pathEl.setAttribute('stroke-width', e.type === 'secret' ? '2.2' : '1.7');
      const opacity = state.selectedId
        ? (touchesSel ? '0.92' : (touchesTwoHop ? '0.45' : '0.14'))
        : '0.88';
      pathEl.setAttribute('stroke-opacity', opacity);
      if (st.dashed) {
        pathEl.setAttribute('stroke-dasharray', e.type === 'secret' ? '6,4' : '3,4');
      }
      if (e.directed) {
        pathEl.setAttribute('marker-end', `url(#arrow-2d-${e.type})`);
      }
      svg.appendChild(pathEl);

      if (showEdgeLabels && (!state.selectedId || touchesSel)) {
        const pill = document.createElementNS(ns, 'rect');
        const txtW = e.label.length * 10 + 10;
        pill.setAttribute('x', String(labelX - txtW / 2));
        pill.setAttribute('y', String(labelY - 8));
        pill.setAttribute('width', String(txtW));
        pill.setAttribute('height', '16');
        pill.setAttribute('rx', '3');
        pill.setAttribute('fill', '#ffffff');
        pill.setAttribute('stroke', st.color);
        pill.setAttribute('stroke-width', '0.9');
        svg.appendChild(pill);

        const txt = document.createElementNS(ns, 'text');
        txt.setAttribute('x', String(labelX));
        txt.setAttribute('y', String(labelY + 3.5));
        txt.setAttribute('text-anchor', 'middle');
        txt.setAttribute('fill', '#111111');
        txt.setAttribute('font-size', '9.5');
        txt.setAttribute('font-weight', '600');
        txt.textContent = e.label;
        svg.appendChild(txt);
      }
    });

    activeChars.forEach(c => {
      const p = pos2d.get(c.id);
      if (!p) return;
      const house = HOUSES[c.house];
      const isSel = state.selectedId === c.id;
      const isCmp = state.compareIds.includes(c.id);
      const lifeStatus = getCharacterLifeStatus(c, state.activeChapter);
      const isDeceased = lifeStatus === 'deceased';
      const isRenounced = lifeStatus === 'renounced';

      const g = document.createElementNS(ns, 'g');
      g.setAttribute('class', 'plane-node');
      g.setAttribute('transform', `translate(${p.x - CARD_W / 2}, ${p.y - CARD_H / 2})`);
      if (isDeceased) g.setAttribute('opacity', '0.68');
      else if (isRenounced) g.setAttribute('opacity', '0.85');

      const rect = document.createElementNS(ns, 'rect');
      rect.setAttribute('class', 'card-bg');
      rect.setAttribute('width', String(CARD_W));
      rect.setAttribute('height', String(CARD_H));
      rect.setAttribute('rx', '4');
      rect.setAttribute('fill', isSel ? '#111111' : '#ffffff');
      rect.setAttribute('stroke', isSel || isCmp ? '#111111' : '#d4d4d4');
      rect.setAttribute('stroke-width', isSel || isCmp ? '2' : '1.1');
      if (isDeceased) rect.setAttribute('stroke-dasharray', '4,3');
      else if (isRenounced) rect.setAttribute('stroke-dasharray', '2,2');
      g.appendChild(rect);

      const bar = document.createElementNS(ns, 'rect');
      bar.setAttribute('x', '0');
      bar.setAttribute('y', '0');
      bar.setAttribute('width', '5');
      bar.setAttribute('height', String(CARD_H));
      bar.setAttribute('rx', '2');
      bar.setAttribute('fill', house.color);
      g.appendChild(bar);

      const nameTxt = document.createElementNS(ns, 'text');
      nameTxt.setAttribute('x', '14');
      nameTxt.setAttribute('y', '21');
      nameTxt.setAttribute('fill', isSel ? '#ffffff' : '#111111');
      nameTxt.setAttribute('font-size', '13');
      nameTxt.setAttribute('font-weight', '700');
      nameTxt.setAttribute('font-family', "'Noto Serif JP', serif");
      nameTxt.textContent = c.name;
      g.appendChild(nameTxt);

      if (isDeceased || isRenounced) {
        const tagText = isDeceased ? '故' : '出家';
        const tagW = isDeceased ? 18 : 28;
        const tagRect = document.createElementNS(ns, 'rect');
        tagRect.setAttribute('x', String(CARD_W - tagW - 6));
        tagRect.setAttribute('y', '6');
        tagRect.setAttribute('width', String(tagW));
        tagRect.setAttribute('height', '15');
        tagRect.setAttribute('rx', '3');
        tagRect.setAttribute('fill', isDeceased ? '#e5e5e5' : '#fef08a');
        g.appendChild(tagRect);

        const tagLabel = document.createElementNS(ns, 'text');
        tagLabel.setAttribute('x', String(CARD_W - tagW / 2 - 6));
        tagLabel.setAttribute('y', '17');
        tagLabel.setAttribute('text-anchor', 'middle');
        tagLabel.setAttribute('fill', '#111111');
        tagLabel.setAttribute('font-size', '9');
        tagLabel.setAttribute('font-weight', '700');
        tagLabel.textContent = tagText;
        g.appendChild(tagLabel);
      }

      const subTxt = document.createElementNS(ns, 'text');
      subTxt.setAttribute('x', '14');
      subTxt.setAttribute('y', '37');
      subTxt.setAttribute('fill', isSel ? '#d4d4d4' : '#525252');
      subTxt.setAttribute('font-size', '9.5');
      subTxt.textContent = house.name;
      g.appendChild(subTxt);

      g.addEventListener('click', (ev) => {
        ev.stopPropagation();
        onSelectCharacter(c.id, false);
      });
      svg.appendChild(g);
    });

    fit2DView(totalW);
  }

  function buildExportSvgString() {
    const clone = svg.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('viewBox', `0 0 ${lastTotalW} ${CONTENT_H}`);
    clone.setAttribute('width', String(lastTotalW));
    clone.setAttribute('height', String(CONTENT_H));
    clone.removeAttribute('class');
    const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bg.setAttribute('width', '100%');
    bg.setAttribute('height', '100%');
    bg.setAttribute('fill', '#f5f5f5');
    clone.insertBefore(bg, clone.firstChild);
    return new XMLSerializer().serializeToString(clone);
  }

  function triggerDownload(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function exportSVG() {
    const svgText = buildExportSvgString();
    const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, 'genji-family-tree.svg');
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportPNG() {
    const svgText = buildExportSvgString();
    const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = lastTotalW * scale;
      canvas.height = CONTENT_H * scale;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#f5f5f5';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(svgUrl);
      canvas.toBlob((pngBlob) => {
        if (!pngBlob) return;
        const pngUrl = URL.createObjectURL(pngBlob);
        triggerDownload(pngUrl, 'genji-family-tree.png');
        setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
      }, 'image/png');
    };
    img.onerror = () => URL.revokeObjectURL(svgUrl);
    img.src = svgUrl;
  }

  fitBtn.addEventListener('click', () => render2DTree());

  container.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.plane-node')) return;
    planePanZoom.dragging = true;
    planePanZoom.startX = e.clientX;
    planePanZoom.startY = e.clientY;
    planePanZoom.moved = 0;
    container.classList.add('dragging');
  });

  window.addEventListener('pointermove', (e) => {
    if (!planePanZoom.dragging || state.viewMode !== '2d') return;
    const dx = e.clientX - planePanZoom.startX;
    const dy = e.clientY - planePanZoom.startY;
    planePanZoom.startX = e.clientX;
    planePanZoom.startY = e.clientY;
    planePanZoom.moved += Math.abs(dx) + Math.abs(dy);
    const scaleX = planePanZoom.w / Math.max(window.innerWidth, 1);
    const scaleY = planePanZoom.h / Math.max(window.innerHeight, 1);
    planePanZoom.x -= dx * scaleX;
    planePanZoom.y -= dy * scaleY;
    applyPlaneViewBox();
  });

  window.addEventListener('pointerup', (e) => {
    if (!planePanZoom.dragging) return;
    const wasClick = planePanZoom.moved < 6 && state.viewMode === '2d' && container.contains(e.target) && !e.target.closest('.plane-node') && !e.target.closest('#plane-fit-btn');
    planePanZoom.dragging = false;
    container.classList.remove('dragging');
    if (wasClick && state.selectedId) {
      onClearSelection();
    }
  });

  container.addEventListener('wheel', (e) => {
    if (state.viewMode !== '2d') return;
    e.preventDefault();
    const factor = e.deltaY > 0 ? 1.1 : 0.91;
    const rect = svg.getBoundingClientRect();
    const mx = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const my = (e.clientY - rect.top) / Math.max(rect.height, 1);
    const newW = Math.max(380, Math.min(2800, planePanZoom.w * factor));
    const newH = Math.max(240, Math.min(2000, planePanZoom.h * factor));
    planePanZoom.x += (planePanZoom.w - newW) * mx;
    planePanZoom.y += (planePanZoom.h - newH) * my;
    planePanZoom.w = newW;
    planePanZoom.h = newH;
    applyPlaneViewBox();
  }, { passive: false });

  return { render2DTree, exportSVG, exportPNG };
}
