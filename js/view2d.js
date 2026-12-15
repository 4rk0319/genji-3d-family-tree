import { HOUSES, HOUSE_ORDER, REL_STYLES, GEN_SHORT_NAMES } from './data/palette.js';
import { EDGES } from './data/edges.js';
import { state } from './state.js';

export function initView2D({ container, svg, fitBtn, onSelectCharacter, onClearSelection }) {
  const planePanZoom = { x: 0, y: 0, w: 1200, h: 720, dragging: false, startX: 0, startY: 0, moved: 0 };
  let lastActiveChars = [];

  function applyPlaneViewBox() {
    svg.setAttribute('viewBox', `${planePanZoom.x.toFixed(1)} ${planePanZoom.y.toFixed(1)} ${planePanZoom.w.toFixed(1)} ${planePanZoom.h.toFixed(1)}`);
  }

  function fit2DView(contentW) {
    const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    const minW = Math.max(contentW || 860, 760);
    const h = 660;
    const w = Math.max(minW, h * aspect);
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

    const byGen = { 1: [], 2: [], 3: [], 4: [] };
    activeChars.forEach(c => byGen[c.gen].push(c));
    Object.values(byGen).forEach(arr => {
      arr.sort((a, b) => (HOUSE_ORDER[a.house] - HOUSE_ORDER[b.house]) || (a.pos[0] - b.pos[0]));
    });

    const CARD_W = 136;
    const CARD_H = 48;
    const GAP_X = 166;
    const GEN_ROW_Y = { 1: 90, 2: 245, 3: 400, 4: 555 };

    const pos2d = new Map();
    const activeGens = [1, 2, 3, 4].filter(g => byGen[g].length > 0);
    const maxCount = Math.max(1, ...activeGens.map(g => byGen[g].length));
    const totalW = Math.max(760, maxCount * GAP_X + 200);
    const centerX = totalW / 2;

    activeGens.forEach(g => {
      const arr = byGen[g];
      const rowW = (arr.length - 1) * GAP_X;
      arr.forEach((c, idx) => {
        pos2d.set(c.id, { x: centerX - rowW / 2 + idx * GAP_X, y: GEN_ROW_Y[g] });
      });
    });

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

    activeGens.forEach(g => {
      const y = GEN_ROW_Y[g];
      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', '40');
      line.setAttribute('x2', String(totalW - 40));
      line.setAttribute('y1', String(y));
      line.setAttribute('y2', String(y));
      line.setAttribute('stroke', 'rgba(148, 163, 184, 0.14)');
      line.setAttribute('stroke-dasharray', '4,4');
      svg.appendChild(line);

      const gText = document.createElementNS(ns, 'text');
      gText.setAttribute('x', '48');
      gText.setAttribute('y', String(y - 32));
      gText.setAttribute('fill', 'rgba(148, 163, 184, 0.72)');
      gText.setAttribute('font-size', '11');
      gText.setAttribute('font-weight', '600');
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

      const pathEl = document.createElementNS(ns, 'path');
      pathEl.setAttribute('d', d);
      pathEl.setAttribute('fill', 'none');
      pathEl.setAttribute('stroke', st.color);
      pathEl.setAttribute('stroke-width', e.type === 'secret' ? '2.2' : '1.8');
      const touchesSel = state.selectedId && (e.source === state.selectedId || e.target === state.selectedId);
      pathEl.setAttribute('stroke-opacity', state.selectedId && !touchesSel ? '0.18' : '0.85');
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
        pill.setAttribute('rx', '4');
        pill.setAttribute('fill', 'rgba(9, 13, 26, 0.92)');
        pill.setAttribute('stroke', st.color);
        pill.setAttribute('stroke-width', '0.8');
        svg.appendChild(pill);

        const txt = document.createElementNS(ns, 'text');
        txt.setAttribute('x', String(labelX));
        txt.setAttribute('y', String(labelY + 3.5));
        txt.setAttribute('text-anchor', 'middle');
        txt.setAttribute('fill', '#e2e8f0');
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

      const g = document.createElementNS(ns, 'g');
      g.setAttribute('class', 'plane-node');
      g.setAttribute('transform', `translate(${p.x - CARD_W / 2}, ${p.y - CARD_H / 2})`);

      const rect = document.createElementNS(ns, 'rect');
      rect.setAttribute('class', 'card-bg');
      rect.setAttribute('width', String(CARD_W));
      rect.setAttribute('height', String(CARD_H));
      rect.setAttribute('rx', '10');
      rect.setAttribute('fill', isSel ? '#1e293b' : '#0f172a');
      rect.setAttribute('stroke', isSel || isCmp ? '#f8fafc' : house.color);
      rect.setAttribute('stroke-width', isSel || isCmp ? '2.2' : '1.3');
      g.appendChild(rect);

      const bar = document.createElementNS(ns, 'rect');
      bar.setAttribute('x', '0');
      bar.setAttribute('y', '0');
      bar.setAttribute('width', '6');
      bar.setAttribute('height', String(CARD_H));
      bar.setAttribute('rx', '3');
      bar.setAttribute('fill', house.color);
      g.appendChild(bar);

      const nameTxt = document.createElementNS(ns, 'text');
      nameTxt.setAttribute('x', '15');
      nameTxt.setAttribute('y', '21');
      nameTxt.setAttribute('fill', '#f8fafc');
      nameTxt.setAttribute('font-size', '13');
      nameTxt.setAttribute('font-weight', '700');
      nameTxt.textContent = c.name;
      g.appendChild(nameTxt);

      const subTxt = document.createElementNS(ns, 'text');
      subTxt.setAttribute('x', '15');
      subTxt.setAttribute('y', '37');
      subTxt.setAttribute('fill', '#94a3b8');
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

  return { render2DTree };
}
