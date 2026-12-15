import { HOUSES, REL_STYLES, GEN_SHORT_NAMES } from './data/palette.js';
import { CHARACTERS, charMap, BEGINNER_IDS, CHAR_ROLES, CHAR_TRIVIA, getCharacterLifeStatus } from './data/characters.js';
import { EDGES, getNeighbors, computeCompareDetails } from './data/edges.js';
import { CHAPTERS, charFirstChapter } from './data/chapters.js';
import { TOUR_STEPS, TRIVIA_LIST } from './data/stories.js';
import { state, PRESETS } from './state.js';
import { initScene3D } from './scene3d.js';
import { initView2D } from './view2d.js';

(function () {
  'use strict';

  const container = document.getElementById('canvas-container');
  const labelsLayer = document.getElementById('labels-layer');
  const plane2dContainer = document.getElementById('plane-2d-container');
  const plane2dSvg = document.getElementById('plane-2d-svg');
  const planeFitBtn = document.getElementById('plane-fit-btn');

  const scene3d = initScene3D({
    container,
    labelsLayer,
    onSelectCharacter: (id, flyTo) => selectCharacter(id, flyTo),
    onClearSelection: () => clearSelection()
  });

  const view2d = initView2D({
    container: plane2dContainer,
    svg: plane2dSvg,
    fitBtn: planeFitBtn,
    onSelectCharacter: (id, flyTo) => selectCharacter(id, flyTo),
    onClearSelection: () => clearSelection()
  });

  // ==========================================
  // URL HASH DEEP-LINKING & SHARE
  // ==========================================
  let isRestoringHash = false;

  function syncHashFromState() {
    if (isRestoringHash) return;
    const params = new URLSearchParams();
    if (state.viewMode === '2d') params.set('v', '2d');
    if (!state.beginnerMode) params.set('cast', 'all');
    if (state.activeArc !== 'all') params.set('arc', state.activeArc);
    if (state.activeChapter > 0) {
      params.set('ch', String(state.activeChapter));
      if (state.chapterMode === 'cumulative') params.set('cm', 'cumul');
    }
    if (state.activeHouse) params.set('house', state.activeHouse);
    if (state.selectedId) params.set('sel', state.selectedId);
    if (state.compareIds.length > 0) params.set('cmp', state.compareIds.join(','));
    if (state.neighborHops === 2) params.set('hops', '2');
    if (state.focusSecretMode) params.set('secret', '1');
    if (state.tourStep > 0) params.set('tour', String(state.tourStep));

    const qs = params.toString();
    const targetHash = qs ? `#${qs}` : '';
    if (window.location.hash !== targetHash) {
      history.replaceState(null, '', targetHash || window.location.pathname + window.location.search);
    }
  }

  function applyHashToState() {
    const raw = window.location.hash.replace(/^#/, '');
    if (!raw) return false;
    isRestoringHash = true;
    try {
      const params = new URLSearchParams(raw);
      const castParam = params.get('cast');
      if (castParam === 'all') state.beginnerMode = false;
      else if (castParam === 'beginner') state.beginnerMode = true;

      const arcParam = params.get('arc');
      if (arcParam === '1' || arcParam === '2' || arcParam === '3') state.activeArc = arcParam;

      const chParam = Number(params.get('ch') || 0);
      if (chParam >= 1 && chParam <= 54) {
        state.activeChapter = chParam;
        state.beginnerMode = false;
      }
      if (params.get('cm') === 'cumul') state.chapterMode = 'cumulative';

      const houseParam = params.get('house');
      if (houseParam && HOUSES[houseParam]) state.activeHouse = houseParam;

      if (params.get('hops') === '2') state.neighborHops = 2;
      if (params.get('secret') === '1') {
        state.focusSecretMode = true;
        state.beginnerMode = false;
      }

      const cmpParam = params.get('cmp');
      if (cmpParam) {
        state.compareIds = cmpParam.split(',').filter(id => charMap.has(id)).slice(0, 3);
      }

      const tourParam = Number(params.get('tour') || 0);
      if (tourParam >= 1 && tourParam < TOUR_STEPS.length) {
        state.tourStep = tourParam;
        state.dockTab = 'tour';
        if (TOUR_STEPS[tourParam].camera) scene3d.setCameraGoal(TOUR_STEPS[tourParam].camera);
      }

      const selParam = params.get('sel');
      if (selParam && charMap.has(selParam)) {
        ensureFullCastFor(selParam);
        state.selectedId = selParam;
        state.dockTab = 'detail';
        renderDetailPanel(charMap.get(selParam));
        scene3d.focusCharacterCamera(charMap.get(selParam));
      }

      if (params.get('v') === '2d') {
        setViewMode('2d', false);
      }
      return true;
    } finally {
      isRestoringHash = false;
    }
  }

  // ==========================================
  // STATE TRANSITION & VISIBILITY ORCHESTRATION
  // ==========================================
  function clearCompareState() {
    if (state.compareIds.length === 0) return;
    state.compareIds = [];
    renderCompareUI();
  }

  function clearTourState() {
    if (state.tourStep === 0) return;
    state.tourStep = 0;
    syncTourUI();
  }

  function ensureFullCastFor(charId) {
    if (state.beginnerMode && !BEGINNER_IDS.has(charId)) {
      state.beginnerMode = false;
      syncCastButtons();
    }
  }

  function updateVisibility() {
    const neighbors = state.selectedId ? getNeighbors(state.selectedId, state.visibleRels, state.neighborHops) : null;
    const activeChapterObj = state.activeChapter > 0 ? CHAPTERS[state.activeChapter - 1] : null;
    const chapterSet = activeChapterObj ? new Set(activeChapterObj.chars) : null;
    const activeTour = (state.tourOpen && state.tourStep > 0) ? TOUR_STEPS[state.tourStep] : null;
    const tourSet = (activeTour && activeTour.nodes) ? new Set(activeTour.nodes) : null;
    const compareDetails = state.compareIds.length >= 2 ? computeCompareDetails(state.compareIds, state.visibleRels) : null;
    const compareSet = compareDetails ? compareDetails.nodeSet : null;

    function isInChapter(charId) {
      if (!activeChapterObj) return true;
      if (state.chapterMode === 'cumulative') {
        return (charFirstChapter.get(charId) || 99) <= state.activeChapter;
      }
      return chapterSet.has(charId);
    }

    function isInCast(charId) {
      if (!state.beginnerMode) return true;
      return BEGINNER_IDS.has(charId);
    }

    const { visibleNodeCount, activeChars } = scene3d.applySceneVisibility({
      neighbors,
      activeChapterObj,
      tourSet,
      compareSet,
      isInChapter,
      isInCast
    });

    const badge = document.getElementById('active-filter-badge');
    const badgeText = document.getElementById('active-filter-text');
    if (compareSet) {
      badge.classList.remove('hidden');
      const names = state.compareIds.map(id => charMap.get(id).name).join(' × ');
      badgeText.textContent = `関係抽出: ${names}（${visibleNodeCount}名）`;
    } else if (state.focusSecretMode) {
      badge.classList.remove('hidden');
      badgeText.textContent = '注目中: 密通と「表・裏の父」の連鎖';
    } else if (state.selectedId) {
      badge.classList.remove('hidden');
      const hopNote = state.neighborHops === 2 ? '（2段階）' : '';
      badgeText.textContent = `選択中: ${charMap.get(state.selectedId).name} の関係${hopNote}`;
    } else if (activeChapterObj) {
      badge.classList.remove('hidden');
      const modeLabel = state.chapterMode === 'cumulative' ? '累計' : '主要人物';
      badgeText.textContent = `第${String(activeChapterObj.num).padStart(2, '0')}帖 ${activeChapterObj.title}（${modeLabel}）`;
    } else if (state.activeHouse) {
      badge.classList.remove('hidden');
      badgeText.textContent = `派閥強調: ${HOUSES[state.activeHouse].name}`;
    } else {
      badge.classList.add('hidden');
    }

    document.getElementById('clear-house-btn').classList.toggle('hidden', !state.activeHouse);
    document.querySelectorAll('.house-pill').forEach(el => {
      el.classList.toggle('active', el.dataset.house === state.activeHouse);
    });

    if (state.selectedId && charMap.has(state.selectedId)) {
      syncDetailLifeStatus(charMap.get(state.selectedId));
    }

    if (state.viewMode === '2d') {
      view2d.render2DTree(activeChars);
    }
    syncHashFromState();
  }

  function setCameraPreset(presetKey) {
    const p = PRESETS[presetKey];
    if (!p) return;

    document.querySelectorAll('.preset-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.preset === presetKey);
    });

    scene3d.setCameraGoal(p);

    if (presetKey === 'secret') {
      clearCompareState();
      clearTourState();
      state.beginnerMode = false;
      syncCastButtons();
      state.focusSecretMode = true;
      state.selectedId = null;
      state.activeHouse = null;
      state.activeArc = 'all';
      state.activeChapter = 0;
      syncChapterUI();
      syncArcButtons();
      hideDetailPanel();
    } else if (presetKey === 'uji') {
      clearCompareState();
      clearTourState();
      state.beginnerMode = false;
      syncCastButtons();
      state.focusSecretMode = false;
      state.selectedId = null;
      state.activeHouse = null;
      state.activeArc = '3';
      state.activeChapter = 0;
      syncChapterUI();
      syncArcButtons();
      hideDetailPanel();
    } else if (presetKey === 'genji') {
      clearCompareState();
      clearTourState();
      state.focusSecretMode = false;
      state.activeArc = 'all';
      state.activeChapter = 0;
      syncChapterUI();
      syncArcButtons();
      selectCharacter('genji', false);
      return;
    } else {
      state.focusSecretMode = false;
      if (presetKey === 'overview' && state.activeArc === '3') {
        state.activeArc = 'all';
        syncArcButtons();
      }
    }
    updateVisibility();
  }

  function selectCharacter(charId, flyTo) {
    const c = charMap.get(charId);
    if (!c) return;
    ensureFullCastFor(charId);
    state.selectedId = charId;
    state.focusSecretMode = false;
    clearTourState();

    if (flyTo) {
      scene3d.focusCharacterCamera(c);
    }

    renderDetailPanel(c);
    setDockTab('detail', true);
    updateVisibility();
  }

  function clearSelection() {
    state.selectedId = null;
    state.focusSecretMode = false;
    hideDetailPanel();
    updateVisibility();
  }

  function hideDetailPanel() {
    document.getElementById('detail-empty').classList.remove('hidden');
    document.getElementById('detail-content').classList.add('hidden');
  }

  function syncDetailLifeStatus(c) {
    const statusPill = document.getElementById('detail-life-status');
    const status = getCharacterLifeStatus(c, state.activeChapter);
    if (state.activeChapter > 0 && status !== 'active') {
      statusPill.classList.remove('hidden');
      const chLabel = `第${String(state.activeChapter).padStart(2, '0')}帖時点`;
      if (status === 'deceased') {
        statusPill.textContent = `${chLabel}：逝去`;
        statusPill.className = 'text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-dashed border-slate-500';
      } else {
        statusPill.textContent = `${chLabel}：出家`;
        statusPill.className = 'text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-indigo-950/80 text-indigo-200 border border-indigo-400/50';
      }
    } else {
      statusPill.classList.add('hidden');
    }
  }

  function renderDetailPanel(c) {
    document.getElementById('detail-empty').classList.add('hidden');
    document.getElementById('detail-content').classList.remove('hidden');
    const house = HOUSES[c.house];

    document.getElementById('detail-house-dot').style.backgroundColor = house.color;
    document.getElementById('detail-name').textContent = c.name;
    document.getElementById('detail-reading').textContent = `（${c.reading}）`;
    document.getElementById('detail-role').textContent = CHAR_ROLES[c.id] || '';
    syncDetailCompareBtn();
    syncDetailLifeStatus(c);

    const aliasesEl = document.getElementById('detail-aliases');
    if (c.aliases && c.aliases.length > 0) {
      aliasesEl.textContent = `別名・呼称：${c.aliases.join(' / ')}`;
      aliasesEl.classList.remove('hidden');
    } else {
      aliasesEl.classList.add('hidden');
    }

    const cTrivia = CHAR_TRIVIA[c.id];
    const triviaBox = document.getElementById('detail-trivia-box');
    if (cTrivia) {
      document.getElementById('detail-trivia').textContent = cTrivia;
      triviaBox.classList.remove('hidden');
    } else {
      triviaBox.classList.add('hidden');
    }

    document.getElementById('detail-house').textContent = house.name;
    document.getElementById('detail-gen').textContent = GEN_SHORT_NAMES[c.gen];
    document.getElementById('detail-part').textContent = c.parts.map(p => p === 3 ? '宇治十帖' : `第${p}部`).join('・');
    document.getElementById('detail-bio').textContent = c.bio;

    const relContainer = document.getElementById('detail-relations');
    relContainer.innerHTML = '';

    const groups = { secret: [], blood: [], romance: [], adoptive: [] };
    EDGES.forEach(e => {
      if (e.source === c.id) {
        groups[e.type].push({ otherId: e.target, label: e.label });
      } else if (e.target === c.id) {
        groups[e.type].push({ otherId: e.source, label: e.label });
      }
    });

    ['secret', 'blood', 'romance', 'adoptive'].forEach(type => {
      const items = groups[type];
      if (items.length === 0) return;

      const sec = document.createElement('div');
      const style = REL_STYLES[type];
      const dashAttr = style.dashed ? `stroke-dasharray="${type === 'secret' ? '5,3' : '2,3'}"` : '';
      sec.innerHTML = `<div class="text-[10.5px] font-semibold mb-1 flex items-center gap-1.5" style="color:${style.color}">
        <svg width="18" height="8" aria-hidden="true"><line x1="0" y1="4" x2="18" y2="4" stroke="${style.color}" stroke-width="2" ${dashAttr} /></svg>
        <span>${style.label}</span>
      </div>`;

      const list = document.createElement('div');
      list.className = 'flex flex-wrap gap-1.5';

      items.forEach(item => {
        const other = charMap.get(item.otherId);
        if (!other) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'px-2 py-1 rounded-md bg-slate-900/90 hover:bg-slate-800 border border-slate-700 hover:border-slate-400 text-left transition flex items-center gap-1.5';
        btn.innerHTML = `
          <span class="w-2 h-2 rounded-full shrink-0" style="background:${HOUSES[other.house].color}"></span>
          <span class="text-xs font-medium text-slate-100">${other.name}</span>
          <span class="text-[10px] text-slate-400">${item.label}</span>
        `;
        btn.addEventListener('click', () => selectCharacter(other.id, true));
        list.appendChild(btn);
      });

      sec.appendChild(list);
      relContainer.appendChild(sec);
    });
  }

  // ==========================================
  // HOUSE LEGEND, PRESETS, SHARE, HOPS
  // ==========================================
  const houseLegendEl = document.getElementById('house-legend');
  Object.values(HOUSES).forEach(h => {
    const count = CHARACTERS.filter(c => c.house === h.id).length;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.house = h.id;
    btn.className = 'house-pill w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-900/50 border border-transparent hover:bg-slate-800/70 transition text-left';
    btn.innerHTML = `
      <span class="flex items-center gap-2 text-xs text-slate-200">
        <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${h.color}"></span>
        <span>${h.name}</span>
      </span>
      <span class="text-[10.5px] text-slate-400">${count}名</span>
    `;
    btn.addEventListener('click', () => {
      clearCompareState();
      clearTourState();
      state.focusSecretMode = false;
      state.activeHouse = (state.activeHouse === h.id) ? null : h.id;
      updateVisibility();
    });
    houseLegendEl.appendChild(btn);
  });

  document.getElementById('clear-house-btn').addEventListener('click', () => {
    state.activeHouse = null;
    updateVisibility();
  });

  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => setCameraPreset(btn.dataset.preset));
  });

  const autoRotateBtn = document.getElementById('autorotate-btn');
  autoRotateBtn.addEventListener('click', () => {
    state.autoRotate = !state.autoRotate;
    autoRotateBtn.classList.toggle('active', state.autoRotate);
  });

  function clearFocusFilters() {
    state.selectedId = null;
    state.activeHouse = null;
    state.activeArc = 'all';
    state.activeChapter = 0;
    state.focusSecretMode = false;
    state.tourStep = 0;
    state.compareIds = [];
    syncChapterUI();
    syncArcButtons();
    syncTourUI();
    renderCompareUI();
    hideDetailPanel();
    updateVisibility();
  }

  function resetAllFilters() {
    state.autoRotate = false;
    autoRotateBtn.classList.remove('active');
    clearFocusFilters();
    setCameraPreset('overview');
  }

  document.getElementById('reset-view-btn').addEventListener('click', resetAllFilters);

  // Share URL button
  const shareUrlBtn = document.getElementById('share-url-btn');
  const shareUrlLabel = document.getElementById('share-url-label');
  let shareTimer = null;
  shareUrlBtn.addEventListener('click', async () => {
    syncHashFromState();
    try {
      await navigator.clipboard.writeText(window.location.href);
      shareUrlLabel.textContent = 'コピー済み';
    } catch {
      shareUrlLabel.textContent = 'URL更新済';
    }
    if (shareTimer) clearTimeout(shareTimer);
    shareTimer = setTimeout(() => {
      shareUrlLabel.textContent = '共有URL';
    }, 2000);
  });

  // 2D Export SVG / PNG
  document.getElementById('export-svg-btn').addEventListener('click', () => view2d.exportSVG());
  document.getElementById('export-png-btn').addEventListener('click', () => view2d.exportPNG());

  // Neighbor Hops toggle (synced between sidebar and detail panel)
  function syncHopButtons() {
    document.querySelectorAll('[data-hop-val]').forEach(btn => {
      const active = Number(btn.dataset.hopVal) === state.neighborHops;
      btn.className = active
        ? 'py-1 px-2 rounded text-[10.5px] font-semibold bg-sky-500/25 text-sky-200 border border-sky-400/50 transition'
        : 'py-1 px-2 rounded text-[10.5px] font-medium text-slate-400 hover:text-slate-200 border border-transparent transition';
    });
  }
  document.querySelectorAll('[data-hop-val]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.neighborHops = Number(btn.dataset.hopVal) === 2 ? 2 : 1;
      syncHopButtons();
      updateVisibility();
    });
  });
  syncHopButtons();

  function syncArcButtons() {
    document.querySelectorAll('.arc-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.arc === state.activeArc);
    });
  }
  document.querySelectorAll('.arc-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      clearCompareState();
      clearTourState();
      state.focusSecretMode = false;
      state.activeArc = btn.dataset.arc;
      state.activeChapter = 0;
      syncChapterUI();
      syncArcButtons();
      updateVisibility();
    });
  });

  // ==========================================
  // 54 CHAPTERS SELECTOR
  // ==========================================
  const chapterSelect = document.getElementById('chapter-select');
  const chapterSlider = document.getElementById('chapter-slider');
  const prevChapBtn = document.getElementById('prev-chapter-btn');
  const nextChapBtn = document.getElementById('next-chapter-btn');
  const clearChapBtn = document.getElementById('clear-chapter-btn');
  const chapterInfoBox = document.getElementById('chapter-info-box');
  const chapterInfoTitle = document.getElementById('chapter-info-title');
  const chapterInfoPart = document.getElementById('chapter-info-part');
  const chapterInfoDesc = document.getElementById('chapter-info-desc');
  const modeFocusBtn = document.getElementById('chapter-mode-focus');
  const modeCumulBtn = document.getElementById('chapter-mode-cumul');

  const partGroups = {
    1: document.createElement('optgroup'),
    2: document.createElement('optgroup'),
    3: document.createElement('optgroup')
  };
  partGroups[1].label = '第一部（第01〜33帖）';
  partGroups[2].label = '第二部（第34〜41帖）';
  partGroups[3].label = '第三部・宇治十帖（第42〜54帖）';

  CHAPTERS.forEach(ch => {
    const opt = document.createElement('option');
    opt.value = String(ch.num);
    opt.textContent = `第${String(ch.num).padStart(2, '0')}帖 ${ch.title}（${ch.reading}）`;
    partGroups[ch.part].appendChild(opt);
  });
  chapterSelect.appendChild(partGroups[1]);
  chapterSelect.appendChild(partGroups[2]);
  chapterSelect.appendChild(partGroups[3]);

  function syncChapterUI() {
    const n = state.activeChapter;
    chapterSelect.value = String(n);
    chapterSlider.value = String(n);
    prevChapBtn.disabled = n <= 0;
    nextChapBtn.disabled = n >= 54;
    clearChapBtn.classList.toggle('hidden', n === 0);

    if (n > 0) {
      const ch = CHAPTERS[n - 1];
      chapterInfoTitle.textContent = `第${String(ch.num).padStart(2, '0')}帖「${ch.title}」`;
      chapterInfoPart.textContent = ch.part === 3 ? (ch.num >= 45 ? '宇治十帖' : '第三部') : `第${ch.part}部`;
      chapterInfoDesc.textContent = ch.desc;
      chapterInfoBox.classList.remove('hidden');
    } else {
      chapterInfoBox.classList.add('hidden');
    }

    const isFocus = state.chapterMode === 'focus';
    modeFocusBtn.className = isFocus
      ? 'py-1 rounded text-[10.5px] font-semibold bg-sky-500/25 text-sky-200 border border-sky-400/50 transition'
      : 'py-1 rounded text-[10.5px] font-medium text-slate-400 hover:text-slate-200 border border-transparent transition';
    modeCumulBtn.className = !isFocus
      ? 'py-1 rounded text-[10.5px] font-semibold bg-sky-500/25 text-sky-200 border border-sky-400/50 transition'
      : 'py-1 rounded text-[10.5px] font-medium text-slate-400 hover:text-slate-200 border border-transparent transition';
  }

  function setChapter(num) {
    const clamped = Math.max(0, Math.min(54, Number(num) || 0));
    state.activeChapter = clamped;
    state.focusSecretMode = false;
    if (clamped > 0) {
      clearCompareState();
      state.beginnerMode = false;
      state.tourStep = 0;
      syncCastButtons();
      syncTourUI();
      state.activeArc = 'all';
      state.selectedId = null;
      hideDetailPanel();
      syncArcButtons();
      const ch = CHAPTERS[clamped - 1];
      if (ch && ch.chars.length > 0 && state.chapterMode === 'focus') {
        scene3d.frameCharacters(ch.chars, { minRadius: 28, maxRadius: 44, baseRadius: 24, perNode: 1.4 });
      }
    }
    syncChapterUI();
    updateVisibility();
  }

  chapterSelect.addEventListener('change', () => setChapter(chapterSelect.value));
  chapterSlider.addEventListener('input', () => setChapter(chapterSlider.value));
  prevChapBtn.addEventListener('click', () => setChapter(state.activeChapter - 1));
  nextChapBtn.addEventListener('click', () => setChapter(state.activeChapter + 1));
  clearChapBtn.addEventListener('click', () => setChapter(0));

  modeFocusBtn.addEventListener('click', () => {
    state.chapterMode = 'focus';
    syncChapterUI();
    updateVisibility();
  });
  modeCumulBtn.addEventListener('click', () => {
    state.chapterMode = 'cumulative';
    syncChapterUI();
    updateVisibility();
  });

  document.querySelectorAll('input[data-rel]').forEach(cb => {
    cb.addEventListener('change', () => {
      state.visibleRels[cb.dataset.rel] = cb.checked;
      updateVisibility();
    });
  });

  document.getElementById('toggle-planes').addEventListener('change', (e) => {
    state.showPlanes = e.target.checked;
    updateVisibility();
  });
  document.getElementById('toggle-labels').addEventListener('change', (e) => {
    state.showLabels = e.target.checked;
    labelsLayer.style.display = (state.viewMode !== '2d' && state.showLabels) ? 'block' : 'none';
    updateVisibility();
  });

  // ==========================================
  // UNIFIED RIGHT DOCK / MOBILE BOTTOM SHEET
  // ==========================================
  const rightDock = document.getElementById('right-dock');
  const tabFilterEl = document.getElementById('control-sidebar');
  const tabTourEl = document.getElementById('tour-card');
  const tabTriviaEl = document.getElementById('trivia-toast');
  const tabDetailEl = document.getElementById('detail-panel');

  function syncDockUI() {
    rightDock.classList.toggle('dock-closed', !state.dockOpen);
    tabFilterEl.classList.toggle('hidden', state.dockTab !== 'filter');
    tabTourEl.classList.toggle('hidden', state.dockTab !== 'tour');
    tabTriviaEl.classList.toggle('hidden', state.dockTab !== 'trivia');
    tabDetailEl.classList.toggle('hidden', state.dockTab !== 'detail');

    document.querySelectorAll('.dock-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.dockTab === state.dockTab);
    });
    document.querySelectorAll('.mobile-nav-btn').forEach(btn => {
      const active = state.dockOpen && btn.dataset.mobileTab === state.dockTab;
      btn.classList.toggle('bg-sky-500/20', active);
    });
  }

  function setDockTab(tab, openDock = true) {
    state.dockTab = tab;
    if (openDock) state.dockOpen = true;
    syncDockUI();
  }

  document.querySelectorAll('.dock-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => setDockTab(btn.dataset.dockTab, true));
  });

  document.querySelectorAll('.mobile-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.mobileTab;
      if (state.dockOpen && state.dockTab === t) {
        state.dockOpen = false;
        syncDockUI();
      } else {
        setDockTab(t, true);
      }
    });
  });

  document.getElementById('toggle-sidebar-btn').addEventListener('click', () => {
    state.dockOpen = !state.dockOpen;
    syncDockUI();
  });

  document.getElementById('close-dock-btn').addEventListener('click', () => {
    state.dockOpen = false;
    syncDockUI();
  });

  document.getElementById('close-detail-btn').addEventListener('click', clearSelection);
  document.getElementById('clear-focus-btn').addEventListener('click', clearFocusFilters);

  // ==========================================
  // CHARACTER SEARCH (INCLUDING ALIASES)
  // ==========================================
  const searchInput = document.getElementById('char-search');
  const searchResults = document.getElementById('search-results');
  const clearSearchBtn = document.getElementById('clear-search-btn');

  searchInput.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    clearSearchBtn.classList.toggle('hidden', q.length === 0);
    if (!q) {
      searchResults.classList.add('hidden');
      searchResults.innerHTML = '';
      return;
    }
    const matches = CHARACTERS.filter(c => {
      const aliasHit = (c.aliases || []).some(a => a.toLowerCase().includes(q));
      return c.name.toLowerCase().includes(q) ||
        c.reading.toLowerCase().includes(q) ||
        HOUSES[c.house].name.toLowerCase().includes(q) ||
        aliasHit;
    });
    if (matches.length === 0) {
      searchResults.innerHTML = '<div class="px-3 py-2 text-xs text-slate-500">該当する人物が見つかりません</div>';
    } else {
      searchResults.innerHTML = '';
      matches.forEach(m => {
        const matchedAlias = (m.aliases || []).find(a => a.toLowerCase().includes(q) && !m.name.includes(q));
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'w-full px-3 py-1.5 text-left hover:bg-slate-800 flex items-center justify-between gap-2 text-xs transition';
        row.innerHTML = `
          <span class="flex items-center gap-2 min-w-0">
            <span class="w-2 h-2 rounded-full shrink-0" style="background:${HOUSES[m.house].color}"></span>
            <span class="text-slate-100 font-medium truncate">${m.name}</span>
            ${matchedAlias ? `<span class="text-[10px] text-sky-300 truncate">(${matchedAlias})</span>` : ''}
          </span>
          <span class="text-[10px] text-slate-400 shrink-0">${GEN_SHORT_NAMES[m.gen]}</span>
        `;
        row.addEventListener('click', () => {
          selectCharacter(m.id, true);
          searchInput.value = '';
          clearSearchBtn.classList.add('hidden');
          searchResults.classList.add('hidden');
          if (window.innerWidth < 768) {
            setDockTab('detail', true);
          }
        });
        searchResults.appendChild(row);
      });
    }
    searchResults.classList.remove('hidden');
  });

  clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    clearSearchBtn.classList.add('hidden');
    searchResults.classList.add('hidden');
    searchInput.focus();
  });

  // ==========================================
  // BEGINNER CAST SWITCH & 6-STEP STORY TOUR
  // ==========================================
  const castBeginnerBtn = document.getElementById('cast-beginner-btn');
  const castAllBtn = document.getElementById('cast-all-btn');
  const closeTourBtn = document.getElementById('close-tour-btn');
  const tourStepBadge = document.getElementById('tour-step-badge');
  const tourTitle = document.getElementById('tour-title');
  const tourBody = document.getElementById('tour-body');
  const tourKeyPoint = document.getElementById('tour-key-point');
  const tourDots = document.getElementById('tour-dots');
  const tourPrevBtn = document.getElementById('tour-prev-btn');
  const tourNextBtn = document.getElementById('tour-next-btn');

  function syncCastButtons() {
    castBeginnerBtn.className = state.beginnerMode
      ? 'px-2 py-1 rounded-md text-[11px] sm:text-xs font-semibold bg-sky-500/25 text-sky-100 border border-sky-400/60 transition whitespace-nowrap'
      : 'px-2 py-1 rounded-md text-[11px] sm:text-xs font-medium text-slate-300 border border-transparent hover:text-white transition whitespace-nowrap';
    castAllBtn.className = !state.beginnerMode
      ? 'px-2 py-1 rounded-md text-[11px] sm:text-xs font-semibold bg-sky-500/25 text-sky-100 border border-sky-400/60 transition whitespace-nowrap'
      : 'px-2 py-1 rounded-md text-[11px] sm:text-xs font-medium text-slate-300 border border-transparent hover:text-white transition whitespace-nowrap';
  }

  castBeginnerBtn.addEventListener('click', () => {
    clearCompareState();
    state.beginnerMode = true;
    state.activeChapter = 0;
    state.tourStep = 0;
    syncChapterUI();
    syncCastButtons();
    syncTourUI();
    updateVisibility();
  });

  castAllBtn.addEventListener('click', () => {
    clearCompareState();
    state.beginnerMode = false;
    state.tourStep = 0;
    syncCastButtons();
    syncTourUI();
    updateVisibility();
  });

  function syncTourUI() {
    const step = TOUR_STEPS[state.tourStep];
    tourStepBadge.textContent = step.badge;
    tourTitle.textContent = step.title;
    tourBody.textContent = step.body;
    tourKeyPoint.textContent = step.tip;

    tourPrevBtn.disabled = state.tourStep === 0;
    if (state.tourStep === 0) {
      tourNextBtn.textContent = 'ガイド開始（1/6）';
    } else if (state.tourStep < TOUR_STEPS.length - 1) {
      tourNextBtn.textContent = `次へ（${state.tourStep + 1}/6）`;
    } else {
      tourNextBtn.textContent = '全体を見て終了';
    }

    tourDots.innerHTML = '';
    TOUR_STEPS.forEach((s, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.title = s.title;
      dot.className = i === state.tourStep
        ? 'w-4 h-1.5 rounded-full bg-amber-400 transition-all'
        : 'w-1.5 h-1.5 rounded-full bg-slate-600 hover:bg-slate-400 transition-all';
      dot.addEventListener('click', () => goToTourStep(i));
      tourDots.appendChild(dot);
    });
  }

  function goToTourStep(idx) {
    clearCompareState();
    state.tourOpen = true;
    setDockTab('tour', true);
    state.tourStep = Math.max(0, Math.min(TOUR_STEPS.length - 1, idx));
    state.selectedId = null;
    state.focusSecretMode = false;
    state.activeChapter = 0;
    state.activeArc = 'all';
    state.activeHouse = null;
    hideDetailPanel();
    syncChapterUI();
    syncArcButtons();
    const step = TOUR_STEPS[state.tourStep];
    if (step.camera) {
      scene3d.setCameraGoal(step.camera);
    }
    syncTourUI();
    updateVisibility();
  }

  closeTourBtn.addEventListener('click', () => {
    state.tourStep = 0;
    setDockTab('filter', true);
    updateVisibility();
  });

  tourPrevBtn.addEventListener('click', () => {
    if (state.tourStep > 0) goToTourStep(state.tourStep - 1);
  });

  tourNextBtn.addEventListener('click', () => {
    if (state.tourStep < TOUR_STEPS.length - 1) {
      goToTourStep(state.tourStep + 1);
    } else {
      state.tourStep = 0;
      state.beginnerMode = false;
      syncCastButtons();
      syncTourUI();
      setDockTab('filter', window.innerWidth >= 768);
      setCameraPreset('overview');
      updateVisibility();
    }
  });

  // ==========================================
  // GENJI TRIVIA
  // ==========================================
  const triviaText = document.getElementById('trivia-text');
  const triviaCounter = document.getElementById('trivia-counter');
  const triviaNextBtn = document.getElementById('trivia-next-btn');
  const triviaJumpBtn = document.getElementById('trivia-jump-btn');
  const triviaCloseBtn = document.getElementById('trivia-close-btn');
  let triviaIdx = 0;

  function renderTrivia() {
    const item = TRIVIA_LIST[triviaIdx];
    triviaText.textContent = item.text;
    triviaCounter.textContent = `${triviaIdx + 1} / ${TRIVIA_LIST.length}`;
    if (item.charId && charMap.has(item.charId)) {
      triviaJumpBtn.classList.remove('hidden');
      triviaJumpBtn.textContent = `${charMap.get(item.charId).name}へ`;
    } else {
      triviaJumpBtn.classList.add('hidden');
    }
  }

  triviaNextBtn.addEventListener('click', () => {
    triviaIdx = (triviaIdx + 1) % TRIVIA_LIST.length;
    renderTrivia();
  });

  triviaJumpBtn.addEventListener('click', () => {
    const item = TRIVIA_LIST[triviaIdx];
    if (item.charId && charMap.has(item.charId)) {
      selectCharacter(item.charId, true);
    }
  });

  triviaCloseBtn.addEventListener('click', () => {
    setDockTab('filter', true);
  });

  // ==========================================
  // 2-3 PEOPLE PATH EXTRACTOR + 1-LINE EXPLANATION
  // ==========================================
  const compareSelect = document.getElementById('compare-add-select');
  const compareChips = document.getElementById('compare-chips');
  const compareStatus = document.getElementById('compare-status');
  const comparePathsEl = document.getElementById('compare-paths');
  const clearCompareBtn = document.getElementById('clear-compare-btn');
  const detailAddCompareBtn = document.getElementById('detail-add-compare-btn');

  CHARACTERS.slice().sort((a, b) => a.gen - b.gen || a.pos[0] - b.pos[0]).forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = `${GEN_SHORT_NAMES[c.gen]}：${c.name}`;
    compareSelect.appendChild(opt);
  });

  function syncDetailCompareBtn() {
    if (!state.selectedId) return;
    const inList = state.compareIds.includes(state.selectedId);
    if (inList) {
      detailAddCompareBtn.textContent = '比較から外す';
    } else if (state.compareIds.length >= 3) {
      detailAddCompareBtn.textContent = '比較枠満員(3/3)';
    } else {
      detailAddCompareBtn.textContent = `＋2〜3人図へ(${state.compareIds.length}/3)`;
    }
  }

  function renderCompareUI() {
    compareChips.innerHTML = '';
    comparePathsEl.innerHTML = '';
    clearCompareBtn.classList.toggle('hidden', state.compareIds.length === 0);

    state.compareIds.forEach(id => {
      const c = charMap.get(id);
      if (!c) return;
      const chip = document.createElement('span');
      chip.className = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-800 border border-sky-400/50 text-[11px] text-slate-100';
      chip.innerHTML = `<span class="w-2 h-2 rounded-full" style="background:${HOUSES[c.house].color}"></span><span>${c.name}</span>`;
      const xBtn = document.createElement('button');
      xBtn.type = 'button';
      xBtn.className = 'text-slate-400 hover:text-white ml-0.5';
      xBtn.textContent = '×';
      xBtn.addEventListener('click', () => removeCompareId(id));
      chip.appendChild(xBtn);
      compareChips.appendChild(chip);
    });

    if (state.compareIds.length === 1) {
      compareStatus.classList.remove('hidden');
      compareStatus.textContent = 'あと1〜2人選ぶと、その人達を繋ぐ家系図を表示します。';
      comparePathsEl.classList.add('hidden');
    } else if (state.compareIds.length >= 2) {
      const details = computeCompareDetails(state.compareIds, state.visibleRels);
      compareStatus.classList.remove('hidden');
      compareStatus.textContent = `関係経路を自動抽出中（計 ${details ? details.nodeSet.size : 0}名）`;
      if (details && details.pathSummaries.length > 0) {
        comparePathsEl.classList.remove('hidden');
        details.pathSummaries.forEach(line => {
          const item = document.createElement('div');
          item.className = 'px-2 py-1 rounded bg-slate-950/85 border border-slate-800 text-[10.5px] text-sky-100 leading-snug';
          item.textContent = line;
          comparePathsEl.appendChild(item);
        });
      } else {
        comparePathsEl.classList.add('hidden');
      }
    } else {
      compareStatus.classList.add('hidden');
      comparePathsEl.classList.add('hidden');
    }
    syncDetailCompareBtn();
  }

  function addCompareId(id) {
    if (!id || !charMap.has(id)) return;
    if (state.compareIds.includes(id)) return;
    if (state.compareIds.length >= 3) {
      state.compareIds.shift();
    }
    state.compareIds.push(id);
    state.tourStep = 0;
    state.focusSecretMode = false;
    syncTourUI();
    renderCompareUI();
    updateVisibility();
    if (state.compareIds.length >= 2 && state.viewMode === '3d') {
      const details = computeCompareDetails(state.compareIds, state.visibleRels);
      if (details && details.nodeSet.size > 0) {
        scene3d.frameCharacters(details.nodeSet, { minRadius: 22, maxRadius: 38, baseRadius: 18, perNode: 1.5 });
      }
    }
  }

  function removeCompareId(id) {
    state.compareIds = state.compareIds.filter(x => x !== id);
    renderCompareUI();
    updateVisibility();
  }

  compareSelect.addEventListener('change', () => {
    if (compareSelect.value) {
      addCompareId(compareSelect.value);
      compareSelect.value = '';
    }
  });

  clearCompareBtn.addEventListener('click', () => {
    state.compareIds = [];
    renderCompareUI();
    updateVisibility();
  });

  detailAddCompareBtn.addEventListener('click', () => {
    if (!state.selectedId) return;
    if (state.compareIds.includes(state.selectedId)) {
      removeCompareId(state.selectedId);
    } else {
      addCompareId(state.selectedId);
    }
  });

  // ==========================================
  // 3D / 2D VIEW SWITCH & KEYBOARD SHORTCUTS
  // ==========================================
  const view3dBtn = document.getElementById('view-3d-btn');
  const view2dBtn = document.getElementById('view-2d-btn');

  function setViewMode(mode, shouldUpdate = true) {
    state.viewMode = mode;
    const is2d = mode === '2d';
    plane2dContainer.classList.toggle('hidden', !is2d);
    labelsLayer.style.display = (!is2d && state.showLabels) ? 'block' : 'none';
    document.querySelectorAll('.cam-3d-only').forEach(el => {
      el.classList.toggle('hidden', is2d);
    });
    document.querySelectorAll('.cam-2d-only').forEach(el => {
      el.classList.toggle('hidden', !is2d);
    });

    view3dBtn.className = !is2d
      ? 'px-2 py-1 rounded-md text-[11px] sm:text-xs font-semibold bg-amber-500/25 text-amber-100 border border-amber-400/60 transition whitespace-nowrap'
      : 'px-2 py-1 rounded-md text-[11px] sm:text-xs font-medium text-slate-300 border border-transparent hover:text-white transition whitespace-nowrap';
    view2dBtn.className = is2d
      ? 'px-2 py-1 rounded-md text-[11px] sm:text-xs font-semibold bg-amber-500/25 text-amber-100 border border-amber-400/60 transition whitespace-nowrap'
      : 'px-2 py-1 rounded-md text-[11px] sm:text-xs font-medium text-slate-300 border border-transparent hover:text-white transition whitespace-nowrap';

    if (shouldUpdate) {
      if (is2d) {
        updateVisibility();
      } else {
        scene3d.refreshOverlayLabels();
        syncHashFromState();
      }
    }
  }

  view3dBtn.addEventListener('click', () => setViewMode('3d'));
  view2dBtn.addEventListener('click', () => setViewMode('2d'));

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!searchResults.classList.contains('hidden')) {
      searchResults.classList.add('hidden');
      return;
    }
    if (state.selectedId) {
      clearSelection();
      return;
    }
    if (state.compareIds.length > 0) {
      clearCompareState();
      updateVisibility();
    }
  });

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  applyHashToState();
  syncChapterUI();
  syncArcButtons();
  syncCastButtons();
  syncTourUI();
  syncHopButtons();
  syncDockUI();
  renderTrivia();
  renderCompareUI();
  updateVisibility();
  scene3d.startAnimation();
})();
