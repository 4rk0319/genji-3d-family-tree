import { HOUSES, GEN_SHORT_NAMES } from './data/palette.js';
import { CHARACTERS, charMap, BEGINNER_IDS, CHAR_ROLES } from './data/characters.js';
import { EDGES } from './data/edges.js';

(function () {
  'use strict';

  // Curated canonical questions with exact explanations and deep-links back to index.html
  const CURATED_QUESTIONS = [
    {
      mode: ['beginner', 'all', 'secret'],
      category: '密通・裏の親子',
      prompt: '表向きは「桐壺帝の第十皇子」として育てられたが、実父が光源氏である人物は誰？',
      answerId: 'reizei',
      distractors: ['suzaku', 'kaoru', 'niou'],
      explanation: '冷泉帝は光源氏と藤壺中宮の密通によって生まれ、表向きは桐壺帝の子として育てられました。',
      hash: '#cmp=genji,fujitsubo,reizei'
    },
    {
      mode: ['beginner', 'all', 'secret'],
      category: '密通・裏の親子',
      prompt: '表向きは「光源氏と女三の宮の子」とされたが、実父が柏木である人物は誰？',
      answerId: 'kaoru',
      distractors: ['niou', 'yugiri', 'reizei'],
      explanation: '薫は柏木と女三の宮の密通の子です。光源氏はかつて自分が桐壺帝にしたのと同じ「表の父」の立場を味わいます。',
      hash: '#cmp=kashiwagi,onna_san,kaoru'
    },
    {
      mode: ['beginner', 'all', 'secret'],
      category: '密通・恋愛',
      prompt: '光源氏が須磨へ退去する直接のきっかけとなった、右大臣の娘との密通相手は誰？',
      answerId: 'oborozukiyo',
      distractors: ['fujitsubo', 'aoi', 'tamakazura'],
      explanation: '朱雀帝への入内予定だった朧月夜と光源氏の密通を父・右大臣が目撃したことが、須磨退去の契機になりました。',
      hash: '#cmp=genji,oborozukiyo'
    },
    {
      mode: ['beginner', 'all'],
      category: '養親子・後見',
      prompt: '明石の君が産んだ「明石の中宮」を養女として育てた人物は誰？',
      answerId: 'murasaki',
      distractors: ['hanachirusato', 'aoi', 'fujitsubo'],
      explanation: '実子がいなかった紫の上が明石の姫君（のちの明石の中宮）を養女として育て、入内を支えました。',
      hash: '#cmp=akashi_kimi,murasaki,akashi_chugu'
    },
    {
      mode: ['beginner', 'all'],
      category: '宇治十帖',
      prompt: '宇治八の宮の三姉妹のうち、薫と匂宮の板挟みになり宇治川入水を図った末に出家したのは誰？',
      answerId: 'ukifune',
      distractors: ['oigimi', 'nakanokimi', 'akashi_chugu'],
      explanation: '浮舟は薫に宇治へ匿われたのち匂宮にも言い寄られ、入水未遂を経て小野の里で出家しました。',
      hash: '#sel=ukifune&arc=3'
    },
    {
      mode: ['all'],
      category: '養親子・後見',
      prompt: '葵の上の没後、光源氏の長男・夕霧の養母を務めた穏やかな人柄の女性は誰？',
      answerId: 'hanachirusato',
      distractors: ['murasaki', 'akashi_kimi', 'rokujo'],
      explanation: '花散里は六条院の夏の町に住み、夕霧を親身に養育しました。',
      hash: '#cmp=hanachirusato,yugiri'
    },
    {
      mode: ['all'],
      category: '婚姻・恋愛',
      prompt: '頭中将と夕顔の娘である玉鬘に強引に求婚し、妻に迎えた貴族は誰？',
      answerId: 'higekuro',
      distractors: ['kashiwagi', 'yugiri', 'genji'],
      explanation: '多くの求婚者が玉鬘に言い寄る中、髭黒が半ば強引に妻へ迎えました。',
      hash: '#cmp=higekuro,tamakazura'
    },
    {
      mode: ['all'],
      category: '婚姻・人間関係',
      prompt: '親友・柏木の死後、その未亡人であった落葉の宮に猛アタックして妻とした人物は誰？',
      answerId: 'yugiri',
      distractors: ['to_no_chujo', 'kaoru', 'genji'],
      explanation: '超真面目と呼ばれた夕霧が落葉の宮を妻に迎えたことで、正妻・雲居の雁が激怒しました。',
      hash: '#cmp=kashiwagi,ochiba,yugiri'
    },
    {
      mode: ['beginner', 'all'],
      category: '血縁関係',
      prompt: '紫の上は、光源氏の永遠の憧れであった「藤壺中宮」とどのような血縁関係？',
      answerId: 'murasaki',
      customChoices: [
        { id: 'murasaki', label: '藤壺の姪（藤壺の兄・式部卿宮の娘）', isCorrect: true },
        { id: 'fujitsubo', label: '藤壺の実妹', isCorrect: false },
        { id: 'akashi_chugu', label: '藤壺の養女', isCorrect: false },
        { id: 'kiritsubo_koi', label: '藤壺の従姉妹', isCorrect: false }
      ],
      explanation: '紫の上は藤壺の兄（式部卿宮）の娘、つまり藤壺の姪にあたり、面影が藤壺に似ていました。',
      hash: '#cmp=fujitsubo,murasaki'
    }
  ];

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function buildEdgeQuestions(allowedPool) {
    const poolSet = new Set(allowedPool.map(c => c.id));
    const generated = [];

    // Count outgoing edges per (source, type, label) so we ONLY emit strictly unambiguous 1-answer questions
    const outGroups = new Map();
    EDGES.forEach(e => {
      if (!e.directed) return;
      if (!poolSet.has(e.source) || !poolSet.has(e.target)) return;
      const key = `${e.target}__${e.type}__${e.label}`;
      if (!outGroups.has(key)) outGroups.set(key, []);
      outGroups.get(key).push(e);
    });

    outGroups.forEach((list) => {
      if (list.length !== 1) return;
      const e = list[0];
      const src = charMap.get(e.source);
      const tgt = charMap.get(e.target);
      if (!src || !tgt) return;

      let relationPhrase = '';
      if (e.label.startsWith('実父')) relationPhrase = '実父';
      else if (e.label.startsWith('実母')) relationPhrase = '実母';
      else if (e.label.startsWith('養父')) relationPhrase = '養父';
      else if (e.label.startsWith('養母')) relationPhrase = '養母';
      else if (e.label === '表向きの父') relationPhrase = '表向きの父';
      else return;

      // Exclude any other character that shares the same relation type to tgt
      const forbidden = new Set(
        EDGES.filter(x => x.target === e.target && (x.type === e.type || x.label.startsWith(relationPhrase.slice(0, 2))))
          .map(x => x.source)
      );
      forbidden.add(e.target);

      const candidates = allowedPool.filter(c => !forbidden.has(c.id) && c.id !== src.id);
      if (candidates.length < 3) return;
      const distractors = shuffle(candidates).slice(0, 3).map(c => c.id);

      generated.push({
        category: e.type === 'secret' ? '密通・秘密' : (e.type === 'adoptive' ? '養親子・表向き' : '血縁関係'),
        prompt: `${tgt.name}の「${relationPhrase}」にあたる人物は誰？`,
        answerId: src.id,
        distractors,
        explanation: `${src.name}は${tgt.name}の${e.label}です。`,
        hash: `#cmp=${src.id},${tgt.id}`
      });
    });

    return generated;
  }

  function buildRoleQuestions(allowedPool) {
    return allowedPool
      .filter(c => CHAR_ROLES[c.id])
      .map(c => {
        const others = shuffle(allowedPool.filter(x => x.id !== c.id)).slice(0, 3).map(x => x.id);
        return {
          category: '人物の役割',
          prompt: `「${CHAR_ROLES[c.id]}」と説明される登場人物は誰？`,
          answerId: c.id,
          distractors: others,
          explanation: `${c.name}（${GEN_SHORT_NAMES[c.gen]}／${HOUSES[c.house].name}）：${c.bio}`,
          hash: `#sel=${c.id}`
        };
      });
  }

  function buildAliasQuestions() {
    // Only use aliases unique to a single character
    const aliasCounts = new Map();
    CHARACTERS.forEach(c => {
      (c.aliases || []).forEach(a => {
        aliasCounts.set(a, (aliasCounts.get(a) || 0) + 1);
      });
    });

    const out = [];
    CHARACTERS.forEach(c => {
      const uniqueAliases = (c.aliases || []).filter(a => aliasCounts.get(a) === 1);
      if (uniqueAliases.length === 0) return;
      const alias = uniqueAliases[0];
      const distractors = shuffle(CHARACTERS.filter(x => x.id !== c.id)).slice(0, 3).map(x => x.id);
      out.push({
        category: '別名・通称',
        prompt: `作中や解説で「${alias}」とも呼ばれる人物は誰？`,
        answerId: c.id,
        distractors,
        explanation: `${c.name}の別名・呼称は「${c.aliases.join(' / ')}」です。${c.bio}`,
        hash: `#sel=${c.id}`
      });
    });
    return out;
  }

  function generateQuizSet(mode, count) {
    const pool = mode === 'beginner'
      ? CHARACTERS.filter(c => BEGINNER_IDS.has(c.id))
      : CHARACTERS;

    let candidates = [];
    if (mode === 'alias') {
      candidates = buildAliasQuestions();
    } else if (mode === 'secret') {
      const curated = CURATED_QUESTIONS.filter(q => q.mode.includes('secret'));
      const secretEdges = buildEdgeQuestions(CHARACTERS).filter(q => q.category === '密通・秘密' || q.category === '養親子・表向き');
      candidates = [...curated, ...secretEdges];
    } else {
      const curated = CURATED_QUESTIONS.filter(q => q.mode.includes(mode));
      const edgeQs = buildEdgeQuestions(pool);
      const roleQs = buildRoleQuestions(pool);
      candidates = [...curated, ...shuffle(edgeQs), ...shuffle(roleQs)];
    }

    // Deduplicate by prompt
    const seenPrompts = new Set();
    const unique = [];
    shuffle(candidates).forEach(q => {
      if (!seenPrompts.has(q.prompt)) {
        seenPrompts.add(q.prompt);
        unique.push(q);
      }
    });

    return unique.slice(0, count).map(q => {
      if (q.customChoices) {
        return { ...q, choices: shuffle(q.customChoices) };
      }
      const choices = shuffle([q.answerId, ...q.distractors]).map(id => {
        const c = charMap.get(id);
        return {
          id,
          label: c ? `${c.name}（${GEN_SHORT_NAMES[c.gen]}）` : id,
          houseColor: c ? HOUSES[c.house].color : '#94a3b8',
          isCorrect: id === q.answerId
        };
      });
      return { ...q, choices };
    });
  }

  // ==========================================
  // QUIZ UI STATE & RENDERING
  // ==========================================
  let selectedMode = 'beginner';
  let selectedCount = 5;
  let questions = [];
  let currentIdx = 0;
  let score = 0;
  let answered = false;
  let reviewLog = [];

  const setupEl = document.getElementById('quiz-setup');
  const playEl = document.getElementById('quiz-play');
  const resultEl = document.getElementById('quiz-result');
  const qCategory = document.getElementById('q-category');
  const qProgressText = document.getElementById('q-progress-text');
  const qScoreText = document.getElementById('q-score-text');
  const qProgressBar = document.getElementById('q-progress-bar');
  const qPrompt = document.getElementById('q-prompt');
  const qChoices = document.getElementById('q-choices');
  const qFeedback = document.getElementById('q-feedback');
  const qFeedbackBadge = document.getElementById('q-feedback-badge');
  const qExplanation = document.getElementById('q-explanation');
  const qJumpLink = document.getElementById('q-jump-link');
  const qNextBtn = document.getElementById('q-next-btn');

  function syncModeButtons() {
    document.querySelectorAll('.quiz-mode-btn').forEach(btn => {
      const active = btn.dataset.mode === selectedMode;
      btn.className = active
        ? 'quiz-mode-btn text-left p-3.5 rounded-xl bg-sky-500/15 border border-sky-400/60 transition'
        : 'quiz-mode-btn text-left p-3.5 rounded-xl bg-slate-900/80 border border-slate-700 hover:border-slate-500 transition';
    });
  }

  function syncCountButtons() {
    document.querySelectorAll('.quiz-count-btn').forEach(btn => {
      const active = Number(btn.dataset.count) === selectedCount;
      btn.className = active
        ? 'quiz-count-btn px-3 py-1 rounded text-xs font-semibold bg-sky-500/25 text-sky-200 border border-sky-400/50'
        : 'quiz-count-btn px-3 py-1 rounded text-xs font-medium text-slate-400 hover:text-white border border-transparent';
    });
  }

  document.querySelectorAll('.quiz-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedMode = btn.dataset.mode;
      syncModeButtons();
    });
  });

  document.querySelectorAll('.quiz-count-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedCount = Number(btn.dataset.count);
      syncCountButtons();
    });
  });

  function startQuiz() {
    questions = generateQuizSet(selectedMode, selectedCount);
    currentIdx = 0;
    score = 0;
    answered = false;
    reviewLog = [];
    setupEl.classList.add('hidden');
    resultEl.classList.add('hidden');
    playEl.classList.remove('hidden');
    renderQuestion();
  }

  function renderQuestion() {
    answered = false;
    const q = questions[currentIdx];
    const total = questions.length;
    qCategory.textContent = q.category;
    qProgressText.textContent = `第 ${currentIdx + 1} / ${total} 問`;
    qScoreText.textContent = `正答 ${score} 問`;
    qProgressBar.style.width = `${((currentIdx + 1) / total) * 100}%`;
    qPrompt.textContent = q.prompt;

    qFeedback.classList.add('hidden');
    qChoices.innerHTML = '';

    q.choices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.idx = String(idx);
      btn.className = 'w-full text-left px-4 py-3 rounded-xl bg-slate-900/85 hover:bg-slate-800 border border-slate-700 hover:border-slate-400 transition flex items-center justify-between gap-3';
      btn.innerHTML = `
        <span class="flex items-center gap-2.5 min-w-0">
          <span class="w-5 h-5 rounded-md bg-slate-800 border border-slate-600 text-[11px] font-bold text-slate-300 flex items-center justify-center shrink-0 tabular-nums">${idx + 1}</span>
          ${choice.houseColor ? `<span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${choice.houseColor}"></span>` : ''}
          <span class="text-sm font-medium text-slate-100">${choice.label}</span>
        </span>
        <span class="choice-status hidden items-center gap-1 text-xs font-bold shrink-0"></span>
      `;
      btn.addEventListener('click', () => handleAnswer(idx));
      qChoices.appendChild(btn);
    });
  }

  function handleAnswer(chosenIdx) {
    if (answered) return;
    answered = true;
    const q = questions[currentIdx];
    const chosen = q.choices[chosenIdx];
    const isRight = Boolean(chosen && chosen.isCorrect);
    if (isRight) score++;

    reviewLog.push({
      prompt: q.prompt,
      explanation: q.explanation,
      correctLabel: q.choices.find(c => c.isCorrect)?.label || '',
      chosenLabel: chosen?.label || '',
      isRight,
      hash: q.hash
    });

    qScoreText.textContent = `正答 ${score} 問`;

    // CUD 3-element feedback (color + shape/icon + explicit text label)
    Array.from(qChoices.children).forEach((btn, idx) => {
      btn.disabled = true;
      const c = q.choices[idx];
      const statusEl = btn.querySelector('.choice-status');
      statusEl.classList.remove('hidden');
      statusEl.classList.add('flex');

      if (c.isCorrect) {
        btn.className = 'w-full text-left px-4 py-3 rounded-xl bg-sky-500/20 border-2 border-sky-400 transition flex items-center justify-between gap-3';
        statusEl.innerHTML = '<i data-lucide="check-circle-2" class="w-4 h-4 text-sky-300"></i><span class="text-sky-200">正解</span>';
      } else if (idx === chosenIdx) {
        btn.className = 'w-full text-left px-4 py-3 rounded-xl bg-amber-500/15 border-2 border-dashed border-amber-400 transition flex items-center justify-between gap-3';
        statusEl.innerHTML = '<i data-lucide="x-circle" class="w-4 h-4 text-amber-300"></i><span class="text-amber-200">不正解</span>';
      } else {
        btn.className = 'w-full text-left px-4 py-3 rounded-xl bg-slate-900/40 border border-slate-800 opacity-50 flex items-center justify-between gap-3';
        statusEl.classList.add('hidden');
      }
    });

    qFeedback.classList.remove('hidden');
    if (isRight) {
      qFeedback.className = 'rounded-xl p-4 space-y-3 bg-sky-950/35 border border-sky-400/50';
      qFeedbackBadge.innerHTML = '<i data-lucide="check-circle-2" class="w-4 h-4 text-sky-300"></i><span class="text-sky-200">正解</span>';
    } else {
      qFeedback.className = 'rounded-xl p-4 space-y-3 bg-amber-950/30 border border-dashed border-amber-400/60';
      qFeedbackBadge.innerHTML = '<i data-lucide="x-circle" class="w-4 h-4 text-amber-300"></i><span class="text-amber-200">不正解</span>';
    }

    qExplanation.textContent = q.explanation;
    qJumpLink.href = `./index.html${q.hash || ''}`;
    qNextBtn.textContent = currentIdx < questions.length - 1 ? '次の問題へ' : '結果を見る';

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function nextStep() {
    if (currentIdx < questions.length - 1) {
      currentIdx++;
      renderQuestion();
    } else {
      renderResult();
    }
  }

  function renderResult() {
    playEl.classList.add('hidden');
    resultEl.classList.remove('hidden');

    const total = questions.length;
    const rate = Math.round((score / Math.max(total, 1)) * 100);
    document.getElementById('result-headline').textContent = `${total}問中 ${score}問正解`;
    document.getElementById('result-rate').textContent = `${rate}%`;

    const listEl = document.getElementById('result-review-list');
    listEl.innerHTML = '';
    reviewLog.forEach((item, i) => {
      const card = document.createElement('div');
      card.className = item.isRight
        ? 'p-3.5 rounded-xl bg-slate-900/75 border border-slate-800 space-y-1.5'
        : 'p-3.5 rounded-xl bg-amber-950/20 border border-dashed border-amber-400/45 space-y-1.5';
      card.innerHTML = `
        <div class="flex items-start justify-between gap-2">
          <div class="text-xs font-bold text-slate-100">Q${i + 1}. ${item.prompt}</div>
          <span class="px-2 py-0.5 rounded text-[10.5px] font-bold shrink-0 ${item.isRight ? 'bg-sky-500/20 text-sky-200' : 'bg-amber-500/20 text-amber-200'}">${item.isRight ? '正解' : '不正解'}</span>
        </div>
        <div class="text-[11px] text-slate-300">答え：${item.correctLabel}${!item.isRight ? ` ／ 選択：${item.chosenLabel}` : ''}</div>
        <div class="text-[11px] text-slate-400 leading-relaxed">${item.explanation}</div>
        <div>
          <a href="./index.html${item.hash || ''}" class="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-300 hover:text-sky-200 underline">
            <span>家系図で確認する</span>
          </a>
        </div>
      `;
      listEl.appendChild(card);
    });
  }

  document.getElementById('start-quiz-btn').addEventListener('click', startQuiz);
  qNextBtn.addEventListener('click', nextStep);
  document.getElementById('retry-same-btn').addEventListener('click', startQuiz);
  document.getElementById('back-setup-btn').addEventListener('click', () => {
    resultEl.classList.add('hidden');
    setupEl.classList.remove('hidden');
  });

  window.addEventListener('keydown', (e) => {
    if (playEl.classList.contains('hidden')) return;
    if (!answered && ['1', '2', '3', '4'].includes(e.key)) {
      const idx = Number(e.key) - 1;
      if (questions[currentIdx]?.choices[idx]) handleAnswer(idx);
    } else if (answered && e.key === 'Enter') {
      nextStep();
    }
  });

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
})();
