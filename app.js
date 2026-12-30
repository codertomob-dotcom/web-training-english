/**
 * VocabAI Studio — Main Application Controller
 * Features:
 *  - Persistent Vocabulary Bank & Spaced Repetition (SRS) via localStorage
 *  - Multi-format File Upload + Editable Preview + AI Auto-Extraction & Enrichment
 *  - 3D Flashcards with Web Speech API TTS & AI Mnemonic Generator
 *  - Adaptive Quiz (EN->VI, VI->EN, Cloze Context) with AI Mistake Explanation
 *  - Listening & Spelling Dictation with Character Hinting
 *  - AI Studio: Bilingual Contextual Story Weaver & AI Sentence Grammar Tutor
 */
(function () {
  'use strict';

  const STORAGE_WORDS_KEY = 'vocabai_words_v1';
  const STORAGE_META_KEY = 'vocabai_meta_v1';

  const STARTER_WORDS = [
    {
      id: 'w_starter_1',
      word: 'resilient',
      ipa: '/rɪˈzɪliənt/',
      pos: 'adj',
      level: 'B2',
      meaning: 'kiên cường, có khả năng phục hồi nhanh',
      example: 'Children are often remarkably resilient in the face of adversity.',
      mnemonic: 'Re-sili-ent: Bật nảy lại như lò xo sau mọi nghịch cảnh.',
      deck: 'IELTS Core Starter',
      status: 'learning',
      reps: 1,
      interval: 1,
      nextReview: Date.now()
    },
    {
      id: 'w_starter_2',
      word: 'ubiquitous',
      ipa: '/juːˈbɪkwɪtəs/',
      pos: 'adj',
      level: 'C1',
      meaning: 'phổ biến khắp nơi, đâu đâu cũng có',
      example: 'Smartphones have become ubiquitous in modern daily life.',
      mnemonic: 'U-bi-quit-ous: Đi đâu (ubi) cũng bắt gặp sự hiện diện của nó.',
      deck: 'IELTS Core Starter',
      status: 'new',
      reps: 0,
      interval: 0,
      nextReview: Date.now()
    },
    {
      id: 'w_starter_3',
      word: 'mitigate',
      ipa: '/ˈmɪtɪɡeɪt/',
      pos: 'verb',
      level: 'C1',
      meaning: 'giảm nhẹ, làm dịu bớt (rủi ro, thiệt hại)',
      example: 'Planting coastal forests helps mitigate the impact of storms.',
      mnemonic: 'Miti-gate: Đóng cổng (gate) chắn bão để giảm nhẹ thiệt hại.',
      deck: 'IELTS Core Starter',
      status: 'new',
      reps: 0,
      interval: 0,
      nextReview: Date.now()
    },
    {
      id: 'w_starter_4',
      word: 'pragmatic',
      ipa: '/præɡˈmætɪk/',
      pos: 'adj',
      level: 'C1',
      meaning: 'thực tế, thực dụng (ưu tiên hiệu quả)',
      example: 'We need a pragmatic solution that works within our budget.',
      mnemonic: 'Prag-matic: Giải quyết bằng hành động thực tiễn thay vì lý thuyết suông.',
      deck: 'IELTS Core Starter',
      status: 'mastered',
      reps: 4,
      interval: 7,
      nextReview: Date.now() + 7 * 86400000
    },
    {
      id: 'w_starter_5',
      word: 'catalyst',
      ipa: '/ˈkætəlɪst/',
      pos: 'noun',
      level: 'B2',
      meaning: 'chất xúc tác, nhân tố thúc đẩy thay đổi',
      example: 'Artificial intelligence acted as a catalyst for educational reform.',
      mnemonic: 'Cata-lyst: Chất xúc tác kích hoạt phản ứng đổi mới nhanh chóng.',
      deck: 'IELTS Core Starter',
      status: 'learning',
      reps: 2,
      interval: 3,
      nextReview: Date.now()
    },
    {
      id: 'w_starter_6',
      word: 'meticulous',
      ipa: '/məˈtɪkjələs/',
      pos: 'adj',
      level: 'C1',
      meaning: 'tỉ mỉ, kỹ càng, chu đáo từng chi tiết',
      example: 'She kept meticulous records of every scientific experiment.',
      mnemonic: 'Me-ticu-lous: Cẩn thận tích (tick) kiểm tra từng chi tiết nhỏ.',
      deck: 'IELTS Core Starter',
      status: 'new',
      reps: 0,
      interval: 0,
      nextReview: Date.now()
    }
  ];

  const SAMPLE_ARTICLE_TEXT = `Artificial intelligence is transforming modern education at an unprecedented pace. Rather than forcing students to memorize isolated word lists, adaptive learning platforms now personalize instruction based on cognitive retention patterns. When learners encounter unfamiliar terminology within authentic reading passages, comprehension becomes significantly deeper and more sustainable.

However, educators emphasize that technology should complement—not replace—deliberate practice. Consistent spaced repetition remains indispensable for transferring fragile short-term memories into permanent lexical fluency. Ultimately, combining intelligent automation with disciplined human curiosity fosters truly autonomous lifelong learners.`;

  const SAMPLE_CSV_TEXT = `word,ipa,pos,meaning,level,example,mnemonic
ephemeral,/ɪˈfemərəl/,adj,"ngắn ngủi, phù du, chóng tàn",C2,"Viral trends on social media are often ephemeral.","Như cánh phù du chỉ rực rỡ trong một ngày ngắn ngủi."
scrutinize,/ˈskruːtənaɪz/,verb,"xem xét kỹ lưỡng, soi xét từng chi tiết",C1,"Auditors were hired to scrutinize the company accounts.","Soi từng chi tiết nhỏ xíu (tiny) dưới kính lúp."
ambiguous,/æmˈbɪɡjuəs/,adj,"mơ hồ, nhập nhằng, đa nghĩa",B2,"The contract contained ambiguous terms that caused confusion.","Ambi (hai hướng): Đi về cả hai phía nên không rõ ràng."
streamline,/ˈstriːmlaɪn/,verb,"tinh gọn, tối ưu hóa quy trình",C1,"Automation helped streamline our daily workflow.","Làm quy trình trôi chảy thẳng mượt như dòng suối (stream)."
lucrative,/ˈluːkrətɪv/,adj,"sinh lời cao, béo bở",C1,"Cloud software has become a highly lucrative market.","Luôn mang lại nhiều lợi lộc, tiền tài (lucre)."`;

  const state = {
    words: [],
    meta: { streak: 1, lastStudyDate: '', theme: 'dark', soundEnabled: true, quizSound: true },
    previewItems: [],
    fcQueue: [],
    fcIndex: 0,
    quizQuestions: [],
    quizIndex: 0,
    quizScore: 0,
    quizCombo: 0,
    dictQueue: [],
    dictIndex: 0,
    dictRevealedCount: 1,
    storySelectedIds: new Set(),
    tenseSubView: 'theory',
    activeDrillTenseId: 'present_simple',
    drillQueue: [],
    drillIndex: 0,
    drillCorrect: 0,
    lastDrillUserAns: '',
    exam: null,
    examTimerId: null,
    nbSubView: 'list',
    nbFilter: 'all',
    nbPracticeMode: 'cards',
    nbQueue: [],
    nbIndex: 0,
    nbCardFlipped: false,
    nbQuizList: [],
    nbQuizIndex: 0,
    nbQuizScore: 0,
    nbClozeReveal: 1
  };

  // Utility helpers
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeRegExp(str) {
    return String(str ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function getLocalDateString(date = new Date()) {
    return date.toLocaleDateString('en-CA');
  }

  function uid() {
    return 'w_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  const UI_ICONS = {
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    speak: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    bookmarkFilled: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
    compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    user: '<svg class="btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    speakBtn: '<svg class="btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    muteBtn: '<svg class="btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
  };

  function updateThemeToggleButton(theme) {
    const btn = document.getElementById('btn-theme-toggle');
    if (!btn) return;
    btn.innerHTML = theme === 'dark' ? UI_ICONS.sun : UI_ICONS.moon;
    btn.setAttribute('aria-label', theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối');
    btn.title = theme === 'dark' ? 'Chuyển sang giao diện Sáng (Alabaster)' : 'Chuyển sang giao diện Tối (Obsidian)';
  }

  function isSoundEnabled() {
    return state.meta.soundEnabled !== false && state.meta.quizSound !== false;
  }

  function updateGlobalSoundButton() {
    const btn = document.getElementById('btn-sound-toggle');
    if (!btn) return;
    const on = isSoundEnabled();
    btn.classList.toggle('is-muted', !on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Loa phát âm: Đang bật (Nhấn để tắt)' : 'Loa phát âm: Đang tắt (Nhấn để bật)';
    btn.setAttribute('aria-label', on ? 'Tắt loa phát âm toàn trang' : 'Bật loa phát âm toàn trang');
    btn.innerHTML = on ? UI_ICONS.speak : UI_ICONS.mute;
  }

  function updateQuizSoundButton() {
    updateGlobalSoundButton();
    const btn = document.getElementById('btn-quiz-sound-toggle');
    if (!btn) return;
    const on = isSoundEnabled();
    btn.className = on ? 'btn btn-soft btn-xs btn-nowrap' : 'btn btn-secondary btn-xs btn-nowrap';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Loa phát âm đang Bật (Nhấn để tắt)' : 'Loa phát âm đang Tắt (Nhấn để bật)';
    btn.innerHTML = `${on ? UI_ICONS.speakBtn : UI_ICONS.muteBtn}<span>Âm thanh: ${on ? 'Bật' : 'Tắt'}</span>`;
  }

  function setSoundEnabled(nextOn, notify = true) {
    state.meta.soundEnabled = Boolean(nextOn);
    state.meta.quizSound = Boolean(nextOn);
    if (!nextOn && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) { /* ignore */ }
    }
    updateQuizSoundButton();
    saveState();
    if (notify) {
      showToast(nextOn ? '🔊 Đã bật loa phát âm' : '🔇 Đã tắt loa phát âm', { duration: 1800 });
    }
  }

  function showToast(msg, opts = {}) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = opts.actionLabel ? 'toast toast-with-action' : 'toast';
    const textSpan = document.createElement('span');
    textSpan.textContent = msg;
    el.appendChild(textSpan);

    let removed = false;
    const dismiss = () => {
      if (removed) return;
      removed = true;
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      setTimeout(() => el.remove(), 220);
    };

    if (opts.actionLabel && typeof opts.onAction === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-action-btn';
      btn.textContent = opts.actionLabel;
      btn.addEventListener('click', () => {
        opts.onAction();
        dismiss();
      });
      el.appendChild(btn);
    }

    container.appendChild(el);
    setTimeout(dismiss, opts.duration || 3200);
  }

  function speakText(text, rate = 0.95) {
    if (!isSoundEnabled()) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch (_) { /* ignore */ }
      }
      return;
    }
    if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      showToast(`🔊 Phát âm: ${text}`);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = rate;
      const voices = window.speechSynthesis.getVoices() || [];
      const enVoice = voices.find(v => /en[-_](US|GB)/i.test(v.lang)) || voices.find(v => /^en/i.test(v.lang));
      if (enVoice) utter.voice = enVoice;
      window.speechSynthesis.speak(utter);
    } catch (_) {
      showToast(`🔊 ${text}`);
    }
  }

  // Persistence
  function loadState() {
    try {
      const savedWords = localStorage.getItem(STORAGE_WORDS_KEY);
      state.words = savedWords ? JSON.parse(savedWords) : [...STARTER_WORDS];
      if (!Array.isArray(state.words) || state.words.length === 0) {
        state.words = [...STARTER_WORDS];
      }
      // Auto-migrate previously saved question words into the dedicated Notebook
      state.words.forEach(w => {
        if (w.deck === 'Từ rút từ Câu hỏi & Đề thi' || w.deck === 'Từ lưu từ Câu hỏi') {
          w.savedFromQuestion = true;
          w.questionSource = w.questionSource || 'Lưu từ câu hỏi & đề thi';
          w.savedAt = w.savedAt || Date.now();
        }
      });
    } catch (_) {
      state.words = [...STARTER_WORDS];
    }

    try {
      const savedMeta = localStorage.getItem(STORAGE_META_KEY);
      if (savedMeta) {
        const parsedMeta = JSON.parse(savedMeta);
        state.meta = { ...state.meta, ...parsedMeta };
        const syncedSound = typeof parsedMeta.soundEnabled === 'boolean'
          ? parsedMeta.soundEnabled
          : (typeof parsedMeta.quizSound === 'boolean' ? parsedMeta.quizSound : true);
        state.meta.soundEnabled = syncedSound;
        state.meta.quizSound = syncedSound;
      }
    } catch (_) { /* ignore */ }

    const today = getLocalDateString();
    if (state.meta.lastStudyDate && state.meta.lastStudyDate !== today) {
      const diffDays = Math.round((new Date(today) - new Date(state.meta.lastStudyDate)) / 86400000);
      if (diffDays === 1) state.meta.streak = (state.meta.streak || 1) + 1;
      else if (diffDays > 1) state.meta.streak = 1;
    }
    state.meta.lastStudyDate = today;
    saveState();
  }

  function saveState() {
    localStorage.setItem(STORAGE_WORDS_KEY, JSON.stringify(state.words));
    localStorage.setItem(STORAGE_META_KEY, JSON.stringify(state.meta));
    updateHeaderStats();
    if (window.VocabCloudSync) {
      window.VocabCloudSync.scheduleAutoSync();
    }
  }

  function getDecks() {
    const set = new Set();
    state.words.forEach(w => {
      if (w.deck) set.add(w.deck);
    });
    return Array.from(set);
  }

  function isWordDue(w) {
    return !w.nextReview || w.nextReview <= Date.now() + 60000;
  }

  function updateHeaderStats() {
    const total = state.words.length;
    const mastered = state.words.filter(w => w.status === 'mastered').length;
    const due = state.words.filter(isWordDue).length;

    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-mastered').textContent = mastered;
    document.getElementById('stat-due').textContent = due;
    document.getElementById('stat-streak').textContent = state.meta.streak || 1;
    document.getElementById('ai-mode-badge').textContent = window.VocabAIEngine.getActiveModeLabel();

    const nbCountEl = document.getElementById('nav-notebook-count');
    if (nbCountEl) {
      const nbTotal = state.words.filter(w => w.savedFromQuestion || w.recentlyStudiedAt).length;
      nbCountEl.textContent = nbTotal;
    }
  }

  function syncAllDeckDropdowns(preferredDeck) {
    const decks = getDecks();
    const selects = [
      { id: 'filter-deck', allLabel: 'Tất cả bộ từ' },
      { id: 'fc-deck-select', allLabel: 'Tất cả bộ từ' },
      { id: 'quiz-deck-select', allLabel: 'Tất cả bộ từ' },
      { id: 'dict-deck-select', allLabel: 'Tất cả bộ từ' },
      { id: 'story-deck-filter', allLabel: 'Tất cả bộ từ' },
      { id: 'tutor-deck-filter', allLabel: 'Tất cả bộ từ' },
      { id: 'rp-deck-select', allLabel: 'Tất cả bộ từ' },
      { id: 'coach-deck-select', allLabel: 'Tất cả bộ từ' }
    ];

    selects.forEach(({ id, allLabel }) => {
      const sel = document.getElementById(id);
      if (!sel) return;
      const prev = preferredDeck || sel.value || 'all';
      sel.innerHTML = `<option value="all">${escapeHtml(allLabel)} (${state.words.length})</option>` +
        decks.map(d => {
          const count = state.words.filter(w => w.deck === d).length;
          return `<option value="${escapeHtml(d)}">${escapeHtml(d)} (${count})</option>`;
        }).join('');
      if (prev === 'all' || decks.includes(prev)) {
        sel.value = prev;
      }
    });
  }

  // Theme
  function applyTheme(theme) {
    state.meta.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    updateThemeToggleButton(theme);
    saveState();
    window.dispatchEvent(new CustomEvent('vocabai:ui-updated', { detail: { source: 'theme', theme } }));
  }

  // Navigation Tabs
  function switchTab(tabName) {
    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    document.querySelectorAll('.tab-panel').forEach(panel => {
      panel.classList.toggle('active', panel.id === `panel-${tabName}`);
    });

    if (tabName === 'dashboard') renderDashboard();
    if (tabName === 'notebook') initNotebookTab();
    if (tabName === 'tenses') initTensesTab();
    if (tabName === 'exam') initExamTab();
    if (tabName === 'flashcards') initFlashcards();
    if (tabName === 'quiz') initQuiz();
    if (tabName === 'dictation') initDictation();
    if (tabName === 'ai-studio') initAIStudio();
    window.dispatchEvent(new CustomEvent('vocabai:ui-updated', { detail: { source: 'tab', tab: tabName } }));
  }

  // ================= TAB 1: DASHBOARD =================
  function renderDashboard() {
    const query = (document.getElementById('search-input').value || '').toLowerCase().trim();
    const deckFilter = document.getElementById('filter-deck').value;
    const statusFilter = document.getElementById('filter-status').value;

    const filtered = state.words.filter(w => {
      if (deckFilter !== 'all' && w.deck !== deckFilter) return false;
      if (statusFilter === 'due' && !isWordDue(w)) return false;
      if (statusFilter !== 'all' && statusFilter !== 'due' && (w.status || 'new') !== statusFilter) return false;
      if (query) {
        const hay = `${w.word} ${w.meaning} ${w.example || ''} ${w.deck || ''}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    const container = document.getElementById('vocab-list-container');
    const emptyBox = document.getElementById('empty-state-box');

    if (filtered.length === 0) {
      container.innerHTML = '';
      emptyBox.classList.remove('hidden');
      return;
    }

    emptyBox.classList.add('hidden');
    const statusLabels = {
      new: { text: 'Mới', cls: 'badge-status-new' },
      learning: { text: 'Đang học', cls: 'badge-status-learning' },
      mastered: { text: 'Thành thạo', cls: 'badge-status-mastered' }
    };

    container.innerHTML = filtered.map(w => {
      const st = statusLabels[w.status || 'new'] || statusLabels.new;
      return `
        <article class="vocab-card" data-id="${escapeHtml(w.id)}">
          <div class="vocab-card-top">
            <div>
              <div class="vocab-word-group">
                <span class="vocab-word">${escapeHtml(w.word)}</span>
                ${w.ipa ? `<span class="vocab-ipa">${escapeHtml(w.ipa)}</span>` : ''}
              </div>
              <div style="display:flex;gap:6px;margin-top:4px;flex-wrap:wrap;">
                ${w.pos ? `<span class="badge badge-pos">${escapeHtml(w.pos)}</span>` : ''}
                ${w.level ? `<span class="badge badge-level">${escapeHtml(w.level)}</span>` : ''}
                <span class="badge ${st.cls}">${st.text}</span>
              </div>
            </div>
            <div class="vocab-card-actions">
              <button class="btn-icon js-speak-word" data-word="${escapeHtml(w.word)}" title="Nghe phát âm" aria-label="Nghe phát âm ${escapeHtml(w.word)}" type="button">${UI_ICONS.speak}</button>
              <button class="btn-icon js-pin-notebook ${w.savedFromQuestion ? 'is-pinned' : ''}" data-id="${escapeHtml(w.id)}" title="${w.savedFromQuestion ? 'Đã có trong Sổ tay ôn riêng' : 'Ghim vào Sổ tay ôn riêng'}" aria-label="Ghim vào Sổ tay" type="button">${w.savedFromQuestion ? UI_ICONS.bookmarkFilled : UI_ICONS.bookmark}</button>
              <button class="btn-icon js-ai-mnemonic-card" data-id="${escapeHtml(w.id)}" title="AI tạo mẹo nhớ (nhấn nhiều lần để đổi kiểu)" aria-label="AI tạo mẹo nhớ" type="button">${UI_ICONS.spark}</button>
              <button class="btn-icon js-explore-word-card" data-word="${escapeHtml(w.word)}" title="Bản đồ từ vựng AI 360°" aria-label="Phân tích 360 độ ${escapeHtml(w.word)}" type="button">${UI_ICONS.compass}</button>
            </div>
          </div>

          <div class="vocab-meaning">${escapeHtml(w.meaning)}</div>
          ${w.example ? `<div class="vocab-example">"${escapeHtml(w.example)}"</div>` : ''}
          ${w.mnemonic ? `<div class="vocab-mnemonic">${escapeHtml(w.mnemonic)}</div>` : ''}

          <div class="vocab-card-footer">
            <span class="vocab-deck-tag">${UI_ICONS.folder}<span>${escapeHtml(w.deck || 'Mặc định')}</span></span>
            <button class="btn btn-danger-ghost js-delete-word" data-id="${escapeHtml(w.id)}" type="button">${UI_ICONS.trash}<span>Xóa</span></button>
          </div>
        </article>
      `;
    }).join('');
    window.dispatchEvent(new CustomEvent('vocabai:ui-updated', { detail: { source: 'dashboard' } }));
  }

  function exportToCSV() {
    const headers = ['word', 'ipa', 'pos', 'level', 'meaning', 'example', 'mnemonic', 'deck', 'status'];
    const escCsv = val => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = [
      headers.join(','),
      ...state.words.map(w => headers.map(h => escCsv(w[h])).join(','))
    ];
    const blob = new Blob(['\uFEFF' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vocabai-export-${getLocalDateString()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`⬇️ Đã xuất ${state.words.length} từ vựng ra file CSV!`);
  }

  // ================= TAB 2: FILE UPLOAD & AI EXTRACTION =================
  function setUploadBanner(message, type = 'info') {
    const banner = document.getElementById('upload-status-banner');
    if (!message) {
      banner.classList.add('hidden');
      return;
    }
    banner.className = `status-banner ${type}`;
    banner.textContent = message;
    banner.classList.remove('hidden');
  }

  function renderPreviewTable(items, deckName) {
    state.previewItems = items.map(it => ({
      selected: true,
      word: it.word || '',
      ipa: it.ipa || '',
      pos: it.pos || '',
      level: it.level || 'B2',
      meaning: it.meaning || '',
      example: it.example || '',
      mnemonic: it.mnemonic || ''
    }));

    const section = document.getElementById('preview-section');
    if (state.previewItems.length === 0) {
      section.classList.add('hidden');
      return;
    }

    section.classList.remove('hidden');
    document.getElementById('preview-deck-name').value = deckName || 'Uploaded Deck';
    document.getElementById('preview-count-badge').textContent = `${state.previewItems.length} từ`;
    document.getElementById('chk-preview-all').checked = true;

    const tbody = document.getElementById('preview-table-body');
    tbody.innerHTML = state.previewItems.map((it, idx) => `
      <tr data-idx="${idx}">
        <td><input type="checkbox" class="js-prev-chk" data-idx="${idx}" ${it.selected ? 'checked' : ''} /></td>
        <td><input type="text" class="js-prev-field" data-idx="${idx}" data-field="word" value="${escapeHtml(it.word)}" style="min-width:165px;" /></td>
        <td><input type="text" class="js-prev-field" data-idx="${idx}" data-field="ipa" value="${escapeHtml(it.ipa)}" style="min-width:95px;" /></td>
        <td><input type="text" class="js-prev-field" data-idx="${idx}" data-field="pos" value="${escapeHtml(it.pos)}" style="min-width:70px;" /></td>
        <td><input type="text" class="js-prev-field" data-idx="${idx}" data-field="meaning" value="${escapeHtml(it.meaning)}" style="min-width:170px;" /></td>
        <td><input type="text" class="js-prev-field" data-idx="${idx}" data-field="example" value="${escapeHtml(it.example)}" style="min-width:210px;" /></td>
        <td><input type="text" class="js-prev-field" data-idx="${idx}" data-field="mnemonic" value="${escapeHtml(it.mnemonic)}" style="min-width:190px;" /></td>
      </tr>
    `).join('');
  }

  function syncPreviewFromDOM() {
    document.querySelectorAll('.js-prev-chk').forEach(chk => {
      const idx = Number(chk.dataset.idx);
      if (state.previewItems[idx]) state.previewItems[idx].selected = chk.checked;
    });
    document.querySelectorAll('.js-prev-field').forEach(inp => {
      const idx = Number(inp.dataset.idx);
      const field = inp.dataset.field;
      if (state.previewItems[idx] && field) {
        state.previewItems[idx][field] = inp.value.trim();
      }
    });
  }

  async function processParsedResult(parsed, maxWords = 10) {
    const cleanDeckName = (parsed.fileName || 'Tài liệu tải lên').replace(/\.[^.]+$/, '');

    if (parsed.mode === 'raw_text') {
      setUploadBanner(`🤖 Đang dùng AI đọc hiểu văn bản "${parsed.fileName}" và trích xuất các từ vựng đắt giá...`, 'info');
      const extracted = await window.VocabAIEngine.extractVocabFromText(parsed.rawText, { maxWords });
      if (extracted.length === 0) {
        setUploadBanner('⚠️ Không tìm thấy từ vựng tiếng Anh phù hợp để trích xuất từ văn bản này.', 'info');
        return;
      }
      renderPreviewTable(extracted, cleanDeckName);
      setUploadBanner(`✨ AI đã trích xuất thành công ${extracted.length} từ vựng kèm nghĩa, IPA, câu ngữ cảnh & mẹo nhớ từ "${parsed.fileName}"!`, 'success');
      return;
    }

    // Structured list (.csv, .tsv, .json, word - meaning .txt)
    let items = parsed.items || [];
    if (items.length === 0) {
      setUploadBanner(`⚠️ Tệp "${parsed.fileName}" không có dòng từ vựng hợp lệ nào.`, 'info');
      return;
    }

    const missingDetails = items.some(it => !it.meaning || !it.ipa || !it.example);
    if (missingDetails && items.length <= 25) {
      setUploadBanner(`🤖 Đã đọc ${items.length} từ từ "${parsed.fileName}". AI đang tự động bổ sung phiên âm IPA, nghĩa và ví dụ còn thiếu...`, 'info');
      items = await window.VocabAIEngine.enrichWordList(items);
    } else if (items.length > 25) {
      const missingMeaningIndices = [];
      items.forEach((it, idx) => {
        if (!String(it.meaning || '').trim()) missingMeaningIndices.push(idx);
      });
      if (missingMeaningIndices.length > 0) {
        setUploadBanner(`🤖 Đã tách được ${items.length} từ từ "${parsed.fileName}". Đang bổ sung nghĩa cho ${missingMeaningIndices.length} mục còn trống...`, 'info');
        const missingSubset = missingMeaningIndices.map(idx => items[idx]);
        const enrichedSubset = await window.VocabAIEngine.enrichWordList(missingSubset);
        missingMeaningIndices.forEach((targetIdx, k) => {
          items[targetIdx] = { ...items[targetIdx], ...enrichedSubset[k] };
        });
      }
    }

    renderPreviewTable(items, cleanDeckName);
    setUploadBanner(`✅ Đã phân tích thành công ${items.length} từ vựng từ "${parsed.fileName}"! Kiểm tra bảng bên dưới rồi nhấn "Lưu Vào Kho Từ Vựng".`, 'success');
  }

  async function handleFileUpload(file) {
    if (!file) return;
    try {
      setUploadBanner(`⏳ Đang đọc tệp "${file.name}"...`, 'info');
      const maxWords = Number(document.getElementById('max-extract-count').value) || 10;
      const parsed = await window.VocabFileParser.parseUploadedFile(file);
      await processParsedResult(parsed, maxWords);
    } catch (err) {
      setUploadBanner(`❌ Lỗi đọc tệp: ${err.message}`, 'info');
      showToast(`❌ ${err.message}`);
    }
  }

  function importSelectedPreviewItems() {
    syncPreviewFromDOM();
    const deckName = (document.getElementById('preview-deck-name').value || 'Uploaded Deck').trim();
    const chosen = state.previewItems.filter(it => it.selected && it.word);

    if (chosen.length === 0) {
      showToast('⚠️ Hãy chọn ít nhất 1 từ vựng để lưu!');
      return;
    }

    let added = 0;
    let updated = 0;

    chosen.forEach(item => {
      const existing = state.words.find(
        w => w.word.toLowerCase() === item.word.toLowerCase() && w.deck === deckName
      );
      if (existing) {
        existing.meaning = item.meaning || existing.meaning;
        existing.ipa = item.ipa || existing.ipa;
        existing.pos = item.pos || existing.pos;
        existing.example = item.example || existing.example;
        existing.mnemonic = item.mnemonic || existing.mnemonic;
        updated++;
      } else {
        state.words.unshift({
          id: uid(),
          word: item.word,
          ipa: item.ipa || '',
          pos: item.pos || 'vocab',
          level: item.level || 'B2',
          meaning: item.meaning || '(Chưa có nghĩa)',
          example: item.example || '',
          mnemonic: item.mnemonic || '',
          deck: deckName,
          status: 'new',
          reps: 0,
          interval: 0,
          nextReview: Date.now(),
          recentlyStudiedAt: Date.now(),
          lastStudyMode: `Vừa tải lên (${deckName})`,
          lastStudyResult: 'good'
        });
        added++;
      }
    });

    saveState();
    syncAllDeckDropdowns(deckName);
    document.getElementById('preview-section').classList.add('hidden');
    setUploadBanner(`🎉 Đã lưu thành công ${added} từ mới${updated ? ` (cập nhật ${updated} từ)` : ''} vào bộ "${deckName}"!`, 'success');
    showToast(`✅ Đã lưu ${added + updated} từ vào bộ "${deckName}"!`);
    switchTab('dashboard');
  }

  // ================= TAB 3: FLASHCARDS 3D & SRS =================
  function initFlashcards() {
    const deck = document.getElementById('fc-deck-select').value || 'all';
    const dueOnly = document.getElementById('fc-due-only').checked;

    let pool = state.words.filter(w => deck === 'all' || w.deck === deck);
    if (dueOnly) pool = pool.filter(isWordDue);
    if (pool.length === 0) pool = state.words;

    state.fcQueue = pool;
    state.fcIndex = 0;
    renderCurrentFlashcard();
  }

  function renderCurrentFlashcard() {
    const cardEl = document.getElementById('flashcard-3d');
    cardEl.classList.remove('is-flipped');

    if (state.fcQueue.length === 0) {
      document.getElementById('fc-word').textContent = 'Kho từ đang trống';
      document.getElementById('fc-ipa').textContent = '';
      document.getElementById('fc-pos').textContent = 'trống';
      document.getElementById('fc-level').textContent = '--';
      document.getElementById('fc-meaning').textContent = 'Chưa có từ vựng nào để ôn tập';
      document.getElementById('fc-example').textContent = 'Hãy thêm từ mới ở Kho Từ Vựng hoặc tải file lên ở mục Upload & AI.';
      document.getElementById('fc-progress-text').textContent = '0 / 0';
      document.getElementById('fc-progress-bar').style.width = '0%';
      return;
    }
    if (state.fcIndex >= state.fcQueue.length) state.fcIndex = 0;
    if (state.fcIndex < 0) state.fcIndex = state.fcQueue.length - 1;

    const item = state.fcQueue[state.fcIndex];
    document.getElementById('fc-word').textContent = item.word;
    document.getElementById('fc-ipa').textContent = item.ipa || '';
    document.getElementById('fc-pos').textContent = item.pos || 'vocab';
    document.getElementById('fc-level').textContent = item.level || 'B2';
    document.getElementById('fc-meaning').textContent = item.meaning;
    document.getElementById('fc-example').textContent = item.example ? `"${item.example}"` : '';

    const total = state.fcQueue.length;
    const pos = state.fcIndex + 1;
    document.getElementById('fc-progress-text').textContent = `${pos} / ${total}`;
    document.getElementById('fc-progress-bar').style.width = `${Math.round((pos / total) * 100)}%`;
    window.dispatchEvent(new CustomEvent('vocabai:ui-updated', { detail: { source: 'flashcard' } }));
  }

  function gradeCurrentFlashcard(grade) {
    const item = state.fcQueue[state.fcIndex];
    if (!item) return;

    const target = state.words.find(w => w.id === item.id);
    if (target) {
      if (grade === 0) {
        target.reps = 0;
        target.interval = 0;
        target.status = 'learning';
        target.nextReview = Date.now();
      } else if (grade === 1) {
        target.reps = (target.reps || 0) + 1;
        target.interval = 1;
        target.status = 'learning';
        target.nextReview = Date.now() + 86400000;
      } else if (grade === 2) {
        target.reps = (target.reps || 0) + 1;
        target.interval = 3;
        target.status = target.reps >= 3 ? 'mastered' : 'learning';
        target.nextReview = Date.now() + 3 * 86400000;
      } else {
        target.reps = (target.reps || 0) + 2;
        target.interval = 7;
        target.status = 'mastered';
        target.nextReview = Date.now() + 7 * 86400000;
      }
      markWordRecentlyStudied(target.id, 'Flashcards 3D', grade <= 1 ? 'need_review' : 'good');
      saveState();
    }

    state.fcIndex = (state.fcIndex + 1) % state.fcQueue.length;
    renderCurrentFlashcard();
  }

  // ================= TAB 4: ADAPTIVE QUIZ =================
  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function buildQuizDistractors(correctWord, mode) {
    const others = state.words.filter(w => w.word.toLowerCase() !== correctWord.word.toLowerCase());
    const dbExtras = Object.entries(window.VocabAIEngine.LEXICAL_DB || {})
      .filter(([k]) => k.toLowerCase() !== correctWord.word.toLowerCase())
      .map(([k, v]) => ({ word: k, meaning: v.meaning }));

    const combinedPool = [...shuffleArray(others), ...shuffleArray(dbExtras)];
    const picked = [];
    const seen = new Set([mode === 'en-vi' ? correctWord.meaning : correctWord.word.toLowerCase()]);

    for (const cand of combinedPool) {
      const val = mode === 'en-vi' ? cand.meaning : cand.word;
      const key = val.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        picked.push(val);
      }
      if (picked.length === 3) break;
    }
    return picked;
  }

  function initQuiz() {
    const deck = document.getElementById('quiz-deck-select').value || 'all';
    const modeSetting = document.getElementById('quiz-mode-select').value || 'mixed';
    let pool = state.words.filter(w => deck === 'all' || w.deck === deck);
    if (pool.length === 0) pool = [...state.words];

    state.quizIndex = 0;
    state.quizScore = 0;
    state.quizCombo = 0;
    document.getElementById('quiz-active-area').classList.remove('hidden');
    document.getElementById('quiz-result-area').classList.add('hidden');
    updateQuizSoundButton();
    updateQuizPills();

    if (pool.length === 0) {
      state.quizQuestions = [];
      document.getElementById('quiz-prompt-badge').textContent = 'Kho từ trống';
      document.getElementById('quiz-q-counter').textContent = '0 / 0';
      document.getElementById('quiz-question-text').textContent = 'Kho từ vựng đang trống';
      document.getElementById('quiz-sub-hint').textContent = 'Hãy thêm từ mới ở Kho Từ Vựng hoặc tải file lên ở mục Upload & AI để bắt đầu trắc nghiệm.';
      document.getElementById('quiz-options-grid').innerHTML = '';
      document.getElementById('btn-quiz-speak')?.classList.add('hidden');
      document.getElementById('btn-quiz-next').classList.add('hidden');
      const fb = document.getElementById('quiz-feedback-box');
      fb.className = 'status-banner info';
      fb.textContent = 'Chưa có từ vựng nào để tạo câu hỏi trắc nghiệm.';
      fb.classList.remove('hidden');
      return;
    }

    const selectedWords = shuffleArray(pool).slice(0, Math.min(10, pool.length));
    const modes = ['en-vi', 'vi-en'];

    state.quizQuestions = selectedWords.map((w, idx) => {
      const qMode = (modeSetting === 'en-vi' || modeSetting === 'vi-en')
        ? modeSetting
        : modes[idx % modes.length];

      if (qMode === 'en-vi') {
        const distractors = buildQuizDistractors(w, 'en-vi');
        return {
          wordObj: w,
          mode: 'en-vi',
          badge: '🇬🇧 Chọn nghĩa tiếng Việt đúng',
          prompt: w.word,
          subHint: `${w.ipa || ''} (${w.pos || 'vocab'})`,
          correct: w.meaning,
          options: shuffleArray([w.meaning, ...distractors])
        };
      }

      const distractors = buildQuizDistractors(w, 'vi-en');
      return {
        wordObj: w,
        mode: 'vi-en',
        badge: '🇻🇳 Chọn từ tiếng Anh tương ứng',
        prompt: w.meaning,
        subHint: `Từ loại: ${w.pos || 'vocab'} • Cấp độ: ${w.level || 'B2'}`,
        correct: w.word,
        options: shuffleArray([w.word, ...distractors])
      };
    });

    renderQuizQuestion();
  }

  function updateQuizPills() {
    document.getElementById('quiz-score-pill').innerHTML = `🎯 Điểm: <strong>${state.quizScore}</strong>`;
    document.getElementById('quiz-streak-pill').innerHTML = `⚡ Combo: <strong>${state.quizCombo}</strong>`;
  }

  function renderQuizQuestion() {
    const q = state.quizQuestions[state.quizIndex];
    if (!q) {
      document.getElementById('quiz-active-area').classList.add('hidden');
      const resArea = document.getElementById('quiz-result-area');
      resArea.classList.remove('hidden');
      const total = state.quizQuestions.length;
      document.getElementById('quiz-final-score').textContent = `Hoàn thành: ${state.quizScore} / ${total} câu đúng!`;
      const ratio = total ? state.quizScore / total : 0;
      document.getElementById('quiz-final-msg').textContent = ratio >= 0.85
        ? '🌟 Tuyệt vời! Bạn đã nắm rất chắc bộ từ vựng này.'
        : '💪 Khởi đầu rất tốt! Hãy ôn lại các từ sai bằng Flashcards hoặc AI Studio nhé.';
      return;
    }

    document.getElementById('quiz-prompt-badge').textContent = q.badge;
    document.getElementById('quiz-q-counter').textContent = `Câu ${state.quizIndex + 1} / ${state.quizQuestions.length}`;
    document.getElementById('quiz-question-text').textContent = q.prompt;
    document.getElementById('quiz-sub-hint').textContent = q.subHint;
    const speakBtn = document.getElementById('btn-quiz-speak');
    if (speakBtn) {
      speakBtn.classList.toggle('hidden', q.mode !== 'en-vi');
    }
    document.getElementById('quiz-feedback-box').classList.add('hidden');
    document.getElementById('btn-quiz-next').classList.add('hidden');

    const grid = document.getElementById('quiz-options-grid');
    grid.innerHTML = q.options.map(opt => `
      <button class="quiz-option-btn" data-opt="${escapeHtml(opt)}" type="button">${escapeHtml(opt)}</button>
    `).join('');
  }

  function handleQuizOptionClick(btn) {
    const q = state.quizQuestions[state.quizIndex];
    if (!q) return;

    const chosen = btn.dataset.opt;
    const isCorrect = chosen === q.correct;

    document.querySelectorAll('.quiz-option-btn').forEach(b => {
      b.disabled = true;
      if (b.dataset.opt === q.correct) b.classList.add('correct');
    });

    document.getElementById('btn-quiz-speak')?.classList.remove('hidden');

    if (isSoundEnabled()) {
      speakText(q.wordObj.word);
    }

    const ipaPart = q.wordObj.ipa ? ` (${escapeHtml(q.wordObj.ipa)})` : '';
    const fb = document.getElementById('quiz-feedback-box');
    fb.classList.remove('hidden');
    fb.style.display = 'block';

    if (isCorrect) {
      state.quizScore++;
      state.quizCombo++;
      fb.className = 'status-banner success';
      fb.innerHTML = `<div>✅ Chính xác! <strong>"${escapeHtml(q.wordObj.word)}"</strong>${ipaPart} = ${escapeHtml(q.wordObj.meaning)}.</div>`;
    } else {
      btn.classList.add('wrong');
      state.quizCombo = 0;
      fb.className = 'status-banner error';
      fb.innerHTML = `<div>❌ Chưa đúng — Đáp án đúng là <strong>"${escapeHtml(q.correct)}"</strong> (<strong>"${escapeHtml(q.wordObj.word)}"</strong>${ipaPart}: ${escapeHtml(q.wordObj.meaning)}).</div>`;
    }

    markWordRecentlyStudied(q.wordObj.id, 'Trắc nghiệm từ', isCorrect ? 'good' : 'need_review');

    updateQuizPills();
    document.getElementById('btn-quiz-next').classList.remove('hidden');
  }

  // ================= TAB 5: LISTENING & DICTATION =================
  function initDictation() {
    const deck = document.getElementById('dict-deck-select').value || 'all';
    let pool = state.words.filter(w => deck === 'all' || w.deck === deck);
    if (pool.length === 0) pool = [...state.words];
    state.dictQueue = shuffleArray(pool);
    state.dictIndex = 0;
    renderDictationItem();
  }

  function buildMask(word, revealCount) {
    return word.split('').map((ch, idx) => {
      if (ch === ' ' || ch === '-') return ch;
      return idx < revealCount ? ch : '_';
    }).join(' ');
  }

  function renderDictationItem() {
    const inp = document.getElementById('dict-input');
    const fb = document.getElementById('dict-feedback');
    if (state.dictQueue.length === 0) {
      document.getElementById('dict-counter').textContent = '0 / 0';
      document.getElementById('dict-pos-badge').textContent = 'Kho trống';
      document.getElementById('dict-meaning-prompt').textContent = 'Kho từ vựng đang trống — hãy thêm từ mới hoặc tải file lên để luyện nghe & gõ từ.';
      document.getElementById('dict-masked-hint').textContent = '';
      if (inp) {
        inp.value = '';
        inp.disabled = true;
      }
      if (fb) {
        fb.className = 'status-banner info';
        fb.textContent = 'Chưa có từ vựng nào trong bộ này. Hãy thêm từ ở Kho Từ Vựng hoặc mục Upload & AI.';
        fb.classList.remove('hidden');
      }
      return;
    }
    if (state.dictIndex >= state.dictQueue.length) state.dictIndex = 0;
    const item = state.dictQueue[state.dictIndex];
    state.dictRevealedCount = 1;

    document.getElementById('dict-counter').textContent = `Từ ${state.dictIndex + 1} / ${state.dictQueue.length}`;
    document.getElementById('dict-pos-badge').textContent = `${item.pos || 'vocab'} • ${item.word.length} ký tự`;
    document.getElementById('dict-meaning-prompt').textContent = item.meaning;
    document.getElementById('dict-masked-hint').textContent = buildMask(item.word, state.dictRevealedCount);
    if (inp) {
      inp.value = '';
      inp.disabled = false;
    }
    if (fb) fb.classList.add('hidden');
  }

  function checkDictationAnswer() {
    const item = state.dictQueue[state.dictIndex];
    if (!item) return;
    const typed = document.getElementById('dict-input').value.trim();
    const fb = document.getElementById('dict-feedback');
    fb.classList.remove('hidden');

    if (typed.toLowerCase() === item.word.toLowerCase()) {
      markWordRecentlyStudied(item.id, 'Nghe & Gõ từ', 'good');
      fb.className = 'status-banner success';
      fb.textContent = `🎉 Chuẩn xác! "${item.word}" (${item.ipa || ''}) — Ví dụ: ${item.example || item.meaning}`;
      speakText(item.word);
      document.getElementById('dict-masked-hint').textContent = item.word.split('').join(' ');
    } else {
      markWordRecentlyStudied(item.id, 'Nghe & Gõ từ', 'need_review');
      fb.className = 'status-banner info';
      fb.textContent = `⚠️ Bạn gõ "${typed || '...'}" — chưa khớp hoàn toàn. Hãy nghe chậm lại hoặc bấm "Gợi ý ký tự" nhé!`;
    }
  }

  // ================= TAB 6: AI STUDIO (4 INTERACTIVE WORKSPACES) =================
  let lastStoryResult = null;
  let storyClozeActive = false;
  let rpHistory = [];
  let rpMissionWords = [];
  let rpUsedSet = new Set();
  let rpRecognition = null;
  let coachWorkoutItems = [];
  let coachWorkoutScore = 0;

  function switchAIStudioTab(tabKey) {
    document.querySelectorAll('[data-studio-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.studioTab === tabKey);
    });
    ['story', 'tutor', 'roleplay', 'lexical'].forEach(k => {
      const pane = document.getElementById(`studio-pane-${k}`);
      if (pane) pane.classList.toggle('hidden', k !== tabKey);
    });
    if (tabKey === 'roleplay' && rpHistory.length === 0) {
      startNewRoleplaySession();
    }
    if (tabKey === 'lexical') {
      renderCoachDiagnostic();
    }
  }

  function getWordsByDeck(deckId) {
    if (!deckId || deckId === 'all') return state.words;
    return state.words.filter(w => w.deck === deckId);
  }

  function renderStoryWordChips(autoSelectDefault = false) {
    const chipBox = document.getElementById('story-word-chips');
    if (!chipBox) return;
    const deckVal = document.getElementById('story-deck-filter')?.value || 'all';
    const pool = getWordsByDeck(deckVal);
    const candidates = pool.slice(0, 28);
    if (autoSelectDefault && state.storySelectedIds.size === 0 && candidates.length > 0) {
      candidates.slice(0, Math.min(5, candidates.length)).forEach(w => state.storySelectedIds.add(w.id));
    }
    chipBox.innerHTML = candidates.map(w => `
      <span class="word-chip ${state.storySelectedIds.has(w.id) ? 'selected' : ''}" data-id="${escapeHtml(w.id)}" title="${escapeHtml(w.meaning)}">
        ${escapeHtml(w.word)}
      </span>
    `).join('');
  }

  function renderTutorWordOptions() {
    const tutorSel = document.getElementById('tutor-word-select');
    if (!tutorSel) return;
    const deckVal = document.getElementById('tutor-deck-filter')?.value || 'all';
    const pool = getWordsByDeck(deckVal);
    const prevVal = tutorSel.value;
    tutorSel.innerHTML = pool.map(w =>
      `<option value="${escapeHtml(w.id)}">${escapeHtml(w.word)} (${escapeHtml(w.pos || 'vocab')}) — ${escapeHtml(w.meaning)}</option>`
    ).join('');
    if (prevVal && pool.some(w => w.id === prevVal)) tutorSel.value = prevVal;
    updateTutorWordInfo();
  }

  function initAIStudio() {
    const enginePill = document.getElementById('studio-engine-pill');
    if (enginePill) enginePill.textContent = window.VocabAIEngine.getActiveModeLabel();

    syncAllDeckDropdowns();
    renderStoryWordChips(true);
    renderTutorWordOptions();
    renderCoachDiagnostic();

    const rpSel = document.getElementById('rp-scenario-select');
    if (rpSel && rpSel.options.length === 0 && Array.isArray(window.VocabAIEngine.ROLEPLAY_SCENARIOS)) {
      rpSel.innerHTML = window.VocabAIEngine.ROLEPLAY_SCENARIOS.map(sc =>
        `<option value="${escapeHtml(sc.id)}">${escapeHtml(sc.name)}</option>`
      ).join('');
    }
  }

  function updateTutorWordInfo() {
    const id = document.getElementById('tutor-word-select')?.value;
    const w = state.words.find(x => x.id === id) || state.words[0];
    const infoEl = document.getElementById('tutor-word-info');
    if (!infoEl || !w) return;
    infoEl.innerHTML = `
      <div><strong>${escapeHtml(w.word)}</strong> <span class="vocab-ipa">${escapeHtml(w.ipa || '')}</span> • <em>${escapeHtml(w.meaning)}</em></div>
      ${w.example ? `<div class="mt-xs" style="font-size:0.8rem;">Ví dụ mẫu: "${escapeHtml(w.example)}"</div>` : ''}
    `;
    document.getElementById('tutor-prompt-box')?.classList.add('hidden');
  }

  function formatHighlightedStory(englishStory, asCloze = false) {
    const safe = escapeHtml(englishStory).replace(/\n/g, '<br/>');
    let clozeIdx = 0;
    return safe.replace(/\*\*([^*]+)\*\*/g, (_, word) => {
      if (asCloze) {
        const idx = clozeIdx++;
        const widthCh = Math.max(8, Math.min(24, word.length + 2));
        return `<input type="text" class="story-cloze-input" data-cloze-idx="${idx}" data-expected="${word}" style="width:${widthCh}ch;" placeholder="(${word.length} ký tự)" autocomplete="off" />`;
      }
      return `<span class="story-highlight js-story-word" data-word="${word}" title="Nhấp để nghe phát âm">${word}</span>`;
    });
  }

  function renderStoryOutput() {
    const out = document.getElementById('story-output-box');
    if (!out || !lastStoryResult) return;
    out.classList.remove('hidden');
    const plainStory = String(lastStoryResult.englishStory || '').replace(/\*\*/g, '');
    out.innerHTML = `
      <div class="panel-row-between gap-sm mb-sm">
        <div>
          <h3 class="section-sm-title">${escapeHtml(lastStoryResult.title || 'Nội dung Ngữ cảnh')}</h3>
          <span class="badge badge-pos mt-xs">${escapeHtml(lastStoryResult.formatLabel || lastStoryResult.format || 'Truyện ngắn')} • ${escapeHtml(lastStoryResult.level || 'B2')}</span>
        </div>
        <div class="btn-row">
          <button id="btn-story-speak-all" class="btn btn-secondary btn-xs" type="button">Nghe cả bài</button>
          <button id="btn-story-cloze-toggle" class="btn btn-soft btn-xs" type="button">${storyClozeActive ? 'Hiện lại đáp án' : 'Luyện điền từ'}</button>
        </div>
      </div>
      <div class="story-prose-box">${formatHighlightedStory(lastStoryResult.englishStory, storyClozeActive)}</div>
      ${storyClozeActive ? `
        <div class="panel-row-between mt-xs mb-sm">
          <span id="story-cloze-score" class="muted-label">Điền vào các ô trống rồi nhấn kiểm tra.</span>
          <button id="btn-story-cloze-check" class="btn btn-primary btn-xs" type="button">Chấm bài điền từ</button>
        </div>
      ` : ''}
      <div class="vocab-mnemonic mt-sm">
        <strong>Bản dịch &amp; Diễn giải:</strong><br/>
        ${escapeHtml(lastStoryResult.vietnameseTranslation).replace(/\n/g, '<br/>')}
      </div>
      ${lastStoryResult.tip ? `<div class="muted-label mt-xs">${escapeHtml(lastStoryResult.tip)}</div>` : ''}
    `;

    document.getElementById('btn-story-speak-all')?.addEventListener('click', () => speakText(plainStory, 0.92));
    document.getElementById('btn-story-cloze-toggle')?.addEventListener('click', () => {
      storyClozeActive = !storyClozeActive;
      renderStoryOutput();
    });
    document.getElementById('btn-story-cloze-check')?.addEventListener('click', () => {
      const inputs = out.querySelectorAll('.story-cloze-input');
      let correct = 0;
      inputs.forEach(inp => {
        const expected = (inp.dataset.expected || '').trim().toLowerCase();
        const actual = inp.value.trim().toLowerCase();
        const ok = actual === expected;
        inp.classList.toggle('is-correct', ok);
        inp.classList.toggle('is-wrong', !ok);
        if (ok) correct++;
        else inp.title = `Đáp án đúng: ${inp.dataset.expected}`;
      });
      const scoreEl = document.getElementById('story-cloze-score');
      if (scoreEl) {
        scoreEl.textContent = correct === inputs.length
          ? `Xuất sắc! Đúng ${correct}/${inputs.length} ô trống.`
          : `Đúng ${correct}/${inputs.length} ô. Rê chuột vào ô đỏ để xem đáp án đúng.`;
      }
    });
  }

  async function handleGenerateStory() {
    const chosenWords = state.words.filter(w => state.storySelectedIds.has(w.id));
    if (chosenWords.length === 0) {
      showToast('Hãy chọn ít nhất 1 từ vựng để tạo nội dung!');
      return;
    }
    const topic = document.getElementById('story-topic-input').value.trim() || 'Học tập & Đời sống';
    const format = document.getElementById('story-format-select')?.value || 'story';
    const level = document.getElementById('story-level-select')?.value || 'B2';
    const btn = document.getElementById('btn-generate-story');

    btn.disabled = true;
    btn.textContent = 'AI đang sáng tác...';
    try {
      lastStoryResult = await window.VocabAIEngine.generateContextualStory(chosenWords, topic, { format, level });
      storyClozeActive = false;
      renderStoryOutput();
    } catch (err) {
      showToast(`Lỗi: ${err.message}`);
    } finally {
      btn.disabled = false;
      btn.textContent = 'AI Sáng Tác Nội Dung Ngữ Cảnh';
    }
  }

  async function handleEvaluateSentence() {
    const id = document.getElementById('tutor-word-select').value;
    const wordObj = state.words.find(w => w.id === id) || state.words[0];
    if (!wordObj) {
      showToast('Kho từ vựng đang trống. Hãy thêm ít nhất 1 từ trước khi chấm câu!');
      return;
    }
    const sentence = document.getElementById('tutor-sentence-input').value.trim();
    if (!sentence) {
      showToast('Hãy viết 1 câu tiếng Anh trước khi chấm điểm!');
      return;
    }

    const btn = document.getElementById('btn-evaluate-sentence');
    const out = document.getElementById('tutor-output-box');
    btn.disabled = true;
    btn.textContent = 'Gia sư AI đang phân tích...';

    try {
      const res = await window.VocabAIEngine.evaluateUserSentence(wordObj, sentence);
      markWordRecentlyStudied(wordObj.id, 'Gia sư AI đặt câu', res.score >= 70 ? 'good' : 'need_review');
      out.classList.remove('hidden');
      const badgeColor = res.score >= 80 ? 'badge-status-mastered' : 'badge-status-learning';
      const subs = res.subScores || { grammar: res.score, lexical: res.score, fluency: res.score };
      const corrections = Array.isArray(res.corrections) ? res.corrections : [];
      const b2 = res.levelUpgrades?.b2 || res.correctedSentence || sentence;
      const c1 = res.levelUpgrades?.c1 || res.improvedSentence || sentence;

      out.innerHTML = `
        <div class="panel-row-between gap-sm mb-sm">
          <span class="badge ${badgeColor}" style="font-size:0.86rem;padding:5px 12px;">Điểm AI: ${res.score}/100 — ${escapeHtml(res.verdict)}</span>
          <button class="btn-icon js-speak-word" data-word="${escapeHtml(c1)}" title="Nghe câu C1" type="button">${UI_ICONS.speak}</button>
        </div>

        <div class="subscore-bars mb-sm">
          <div class="subscore-item"><span>Ngữ pháp</span><div class="subscore-track"><div class="subscore-fill" style="width:${subs.grammar}%"></div></div><strong>${subs.grammar}</strong></div>
          <div class="subscore-item"><span>Từ vựng</span><div class="subscore-track"><div class="subscore-fill" style="width:${subs.lexical}%"></div></div><strong>${subs.lexical}</strong></div>
          <div class="subscore-item"><span>Độ tự nhiên</span><div class="subscore-track"><div class="subscore-fill" style="width:${subs.fluency}%"></div></div><strong>${subs.fluency}</strong></div>
        </div>

        <p style="font-size:0.88rem;margin-bottom:10px;">${escapeHtml(res.feedback)}</p>

        ${corrections.length > 0 ? `
          <div class="corrections-list mb-sm">
            ${corrections.map(c => `<div class="correction-item"><strong>${escapeHtml(c.issue)}:</strong> ${escapeHtml(c.fix)}</div>`).join('')}
          </div>
        ` : ''}

        <div class="upgrade-tiers-grid">
          <div class="upgrade-tier-card">
            <div class="panel-row-between"><strong>Câu đã sửa chuẩn</strong><button class="btn-icon js-speak-word" data-word="${escapeHtml(res.correctedSentence || sentence)}" aria-label="Nghe câu đã sửa" type="button">${UI_ICONS.speak}</button></div>
            <p>"${escapeHtml(res.correctedSentence || sentence)}"</p>
          </div>
          <div class="upgrade-tier-card">
            <div class="panel-row-between"><strong>Nâng cấp B2 Tự nhiên</strong><button class="btn-icon js-speak-word" data-word="${escapeHtml(b2)}" aria-label="Nghe câu B2" type="button">${UI_ICONS.speak}</button></div>
            <p>"${escapeHtml(b2)}"</p>
          </div>
          <div class="upgrade-tier-card upgrade-tier-gold">
            <div class="panel-row-between"><strong>Nâng cấp C1 Học thuật</strong><button class="btn-icon js-speak-word" data-word="${escapeHtml(c1)}" aria-label="Nghe câu C1" type="button">${UI_ICONS.speak}</button></div>
            <p>"${escapeHtml(c1)}"</p>
          </div>
        </div>
      `;
    } catch (err) {
      showToast(`Lỗi: ${err.message}`);
    } finally {
      btn.disabled = false;
      btn.textContent = 'AI Chấm Điểm & Phân Tích 3 Tiêu Chí';
    }
  }

  // ---- ROLEPLAY CONVERSATION ----
  function pickMissionWords() {
    const deckVal = document.getElementById('rp-deck-select')?.value || 'all';
    const pool = getWordsByDeck(deckVal).filter(w => w && w.word);
    return shuffleArray(pool).slice(0, Math.min(3, pool.length));
  }

  function renderRoleplayMissions() {
    const box = document.getElementById('rp-mission-chips');
    const score = document.getElementById('rp-mission-score');
    if (box) {
      box.innerHTML = rpMissionWords.map(w => {
        const done = rpUsedSet.has(w.word);
        return `<span class="rp-mission-chip ${done ? 'done' : ''}" title="${escapeHtml(w.meaning)}">${done ? '✓ ' : ''}${escapeHtml(w.word)}</span>`;
      }).join('');
    }
    if (score) {
      score.innerHTML = `Nhiệm vụ: <strong>${rpUsedSet.size}/${rpMissionWords.length}</strong>`;
    }
  }

  function appendRoleplayBubble(entry) {
    const log = document.getElementById('rp-chat-log');
    if (!log) return;
    const isUser = entry.role === 'user';
    const div = document.createElement('div');
    div.className = `rp-bubble ${isUser ? 'rp-user' : 'rp-ai'}`;
    div.innerHTML = isUser
      ? `
        <div class="rp-bubble-head"><strong>Bạn</strong></div>
        <div class="rp-bubble-text">${escapeHtml(entry.text)}</div>
      `
      : `
        <div class="rp-bubble-head">
          <strong>${escapeHtml(entry.partnerName || 'AI Partner')}</strong>
          <button class="btn-icon js-speak-word" data-word="${escapeHtml(entry.text)}" title="Nghe phát âm" type="button" style="width:28px;height:28px;">${UI_ICONS.speak}</button>
        </div>
        <div class="rp-bubble-text">${escapeHtml(entry.text)}</div>
        ${entry.vi ? `<div class="rp-bubble-vi">${escapeHtml(entry.vi)}</div>` : ''}
        ${entry.coachTip ? `<div class="rp-coach-note">${escapeHtml(entry.coachTip)}${entry.betterSaying ? `<div class="mt-xs"><em>Gợi ý tự nhiên hơn:</em> "${escapeHtml(entry.betterSaying)}"</div>` : ''}</div>` : ''}
      `;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }

  async function startNewRoleplaySession() {
    rpHistory = [];
    rpUsedSet = new Set();
    rpMissionWords = pickMissionWords();
    renderRoleplayMissions();
    const log = document.getElementById('rp-chat-log');
    if (log) log.innerHTML = '';
    document.getElementById('rp-hint-box')?.classList.add('hidden');

    const scenarioId = document.getElementById('rp-scenario-select')?.value || 'cafe';
    const openTurn = await window.VocabAIEngine.generateRoleplayTurn(scenarioId, [], '', rpMissionWords);
    const entry = { role: 'ai', partnerName: openTurn.partnerName, text: openTurn.aiReplyEn, vi: openTurn.aiReplyVi, coachTip: openTurn.coachTip };
    rpHistory.push(entry);
    appendRoleplayBubble(entry);
    const hintBox = document.getElementById('rp-hint-box');
    if (hintBox && openTurn.followUpHint) hintBox.dataset.hint = openTurn.followUpHint;
  }

  async function handleRoleplaySend() {
    const inp = document.getElementById('rp-user-input');
    const sendBtn = document.getElementById('btn-rp-send');
    const text = (inp?.value || '').trim();
    if (!text) return;

    const historyBeforeUser = [...rpHistory];
    const userEntry = { role: 'user', text };
    rpHistory.push(userEntry);
    appendRoleplayBubble(userEntry);
    inp.value = '';
    sendBtn.disabled = true;
    sendBtn.textContent = '...';

    try {
      const scenarioId = document.getElementById('rp-scenario-select')?.value || 'cafe';
      const reply = await window.VocabAIEngine.generateRoleplayTurn(scenarioId, historyBeforeUser, text, rpMissionWords);
      (reply.usedMissions || []).forEach(w => rpUsedSet.add(w));
      renderRoleplayMissions();
      const aiEntry = {
        role: 'ai',
        partnerName: reply.partnerName,
        text: reply.aiReplyEn,
        vi: reply.aiReplyVi,
        coachTip: reply.coachTip,
        betterSaying: reply.betterSaying
      };
      rpHistory.push(aiEntry);
      appendRoleplayBubble(aiEntry);
      const hintBox = document.getElementById('rp-hint-box');
      if (hintBox && reply.followUpHint) hintBox.dataset.hint = reply.followUpHint;
    } catch (err) {
      showToast(`Lỗi: ${err.message}`);
    } finally {
      sendBtn.disabled = false;
      sendBtn.textContent = 'Gửi';
    }
  }

  // ---- 360° LEXICAL MAP & AI DIAGNOSTIC WORKOUT ----
  async function handleLexicalExplore(customWord) {
    const inp = document.getElementById('lex-search-input');
    const query = String(customWord !== undefined ? customWord : (inp?.value || '')).trim();
    if (!query) {
      showToast('Hãy nhập 1 từ hoặc cụm từ tiếng Anh để phân tích 360°!');
      return;
    }
    if (inp) inp.value = query;
    const btn = document.getElementById('btn-lex-analyze');
    const out = document.getElementById('lex-output-box');
    btn.disabled = true;
    btn.textContent = 'Đang phân tích...';

    try {
      const existing = state.words.find(w => w.word.toLowerCase() === query.toLowerCase()) || null;
      const map = await window.VocabAIEngine.exploreWordDeep(query, existing);
      out.classList.remove('hidden');
      const alreadySaved = Boolean(existing);

      out.innerHTML = `
        <div class="panel-row-between gap-sm mb-sm">
          <div>
            <span class="vocab-word">${escapeHtml(map.word)}</span>
            <span class="vocab-ipa" style="margin-left:8px;">${escapeHtml(map.ipa || '')}</span>
            <div class="inline-cluster mt-xs">
              <span class="badge badge-pos">${escapeHtml(map.pos || 'vocab')}</span>
              <span class="badge badge-level">${escapeHtml(map.level || 'B2')}</span>
            </div>
          </div>
          <div class="btn-row">
            <button class="btn-icon js-speak-word" data-word="${escapeHtml(map.word)}" aria-label="Nghe phát âm từ" type="button">${UI_ICONS.speak}</button>
            ${alreadySaved
              ? '<span class="badge badge-status-mastered">Đã có trong Kho</span>'
              : `<button id="btn-lex-save-word" class="btn btn-soft btn-xs" type="button">+ Lưu vào Kho</button>`}
          </div>
        </div>
        <div class="vocab-meaning mb-sm">${escapeHtml(map.meaning || '')}</div>

        <div class="lex-section">
          <div class="lex-title">Họ từ (Word Family)</div>
          <div class="lex-chip-row">
            ${(map.wordFamily || []).map(f => `<span class="lex-chip"><strong>${escapeHtml(f.form)}</strong> <em>(${escapeHtml(f.pos)})</em></span>`).join('')}
          </div>
        </div>

        <div class="lex-section">
          <div class="lex-title">Collocations hay dùng</div>
          <div class="lex-chip-row">
            ${(map.collocations || []).map(c => `<button class="lex-chip lex-chip-btn js-speak-word" data-word="${escapeHtml(c)}" type="button">${escapeHtml(c)}</button>`).join('')}
          </div>
        </div>

        ${(map.synonyms?.length || map.antonyms?.length) ? `
          <div class="lex-section">
            <div class="lex-title">Đồng nghĩa &amp; Trái nghĩa</div>
            <div class="lex-chip-row">
              ${(map.synonyms || []).map(s => `<button class="lex-chip lex-chip-syn js-lex-jump" data-word="${escapeHtml(s)}" type="button">≈ ${escapeHtml(s)}</button>`).join('')}
              ${(map.antonyms || []).map(a => `<button class="lex-chip lex-chip-ant js-lex-jump" data-word="${escapeHtml(a)}" type="button">≠ ${escapeHtml(a)}</button>`).join('')}
            </div>
          </div>
        ` : ''}

        <div class="lex-section">
          <div class="lex-title">3 Ví dụ đa ngữ cảnh</div>
          ${(map.examples || []).map(ex => `
            <div class="lex-example-item">
              <div class="panel-row-between"><span class="badge badge-level">${escapeHtml(ex.context)}</span><button class="btn-icon js-speak-word" data-word="${escapeHtml(ex.en)}" aria-label="Nghe câu ví dụ" type="button" style="width:26px;height:26px;">${UI_ICONS.speak}</button></div>
              <div class="mt-xs" style="font-size:0.86rem;">"${escapeHtml(ex.en)}"</div>
              <div class="muted-label">${escapeHtml(ex.vi)}</div>
            </div>
          `).join('')}
        </div>

        ${map.usageNote ? `<div class="vocab-mnemonic mt-xs">${escapeHtml(map.usageNote)}</div>` : ''}
      `;

      document.getElementById('btn-lex-save-word')?.addEventListener('click', (ev) => {
        state.words.unshift({
          id: uid(),
          word: map.word,
          ipa: map.ipa || '',
          pos: map.pos || 'vocab',
          level: map.level || 'B2',
          meaning: map.meaning || '',
          example: map.examples?.[0]?.en || '',
          mnemonic: '',
          deck: 'AI 360° Saved',
          status: 'new',
          reps: 0,
          interval: 0,
          nextReview: Date.now(),
          recentlyStudiedAt: Date.now(),
          lastStudyMode: 'Bản đồ AI 360°',
          lastStudyResult: 'good'
        });
        saveState();
        syncAllDeckDropdowns();
        ev.currentTarget.outerHTML = '<span class="badge badge-status-mastered">Đã lưu!</span>';
        showToast(`Đã lưu "${map.word}" vào bộ "AI 360° Saved"!`);
      });
    } catch (err) {
      showToast(`Lỗi: ${err.message}`);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Phân Tích';
    }
  }

  function renderCoachDiagnostic() {
    const box = document.getElementById('coach-diagnostic-box');
    if (!box) return;
    const due = state.words.filter(isWordDue).length;
    const unmastered = state.words.filter(w => w.status !== 'mastered').length;
    const weakRecent = state.words.filter(w => w.lastStudyResult === 'need_review').length;
    box.innerHTML = `
      <strong>Chẩn đoán nhanh kho từ (${state.words.length} từ):</strong><br/>
      • Cần ôn hôm nay: <strong>${due}</strong> • Chưa thuộc: <strong>${unmastered}</strong> • Vừa trả lời sai: <strong>${weakRecent}</strong>
    `;
  }

  async function handleGenerateWorkout() {
    const deckVal = document.getElementById('coach-deck-select')?.value || 'all';
    const count = Number(document.getElementById('coach-qcount-select')?.value || 6);
    const pool = getWordsByDeck(deckVal);
    const box = document.getElementById('coach-workout-box');
    const items = await window.VocabAIEngine.generateSmartPracticeSet(pool, { count });
    if (items.length === 0) {
      showToast('Bộ từ này chưa có đủ dữ liệu để tạo bài tập!');
      return;
    }
    coachWorkoutItems = items;
    coachWorkoutScore = 0;
    box.classList.remove('hidden');
    box.innerHTML = `
      <div class="panel-row-between mb-sm">
        <span class="badge badge-pos">Đề luyện cá nhân hóa • ${items.length} câu</span>
        <span id="coach-score-label" class="muted-counter">Đúng: 0 / ${items.length}</span>
      </div>
      <div class="workout-list">
        ${items.map((q, idx) => `
          <div class="workout-q-card" data-wq-idx="${idx}">
            <div class="panel-row-between mb-xs">
              <span class="badge badge-level">Câu ${idx + 1} • ${q.type === 'cloze_mcq' ? 'Điền ngữ cảnh' : q.type === 'meaning_match' ? 'Chọn nghĩa' : 'Tự gõ từ'}</span>
            </div>
            <div style="font-size:0.9rem;font-weight:600;margin-bottom:4px;">${escapeHtml(q.prompt)}</div>
            ${q.subHint ? `<div class="muted-label mb-xs">${escapeHtml(q.subHint)}</div>` : ''}
            ${q.type === 'active_typing' ? `
              <div class="input-action-row">
                <input class="input js-wq-input" data-wq-idx="${idx}" type="text" placeholder="Gõ đáp án..." autocomplete="off" />
                <button class="btn btn-soft btn-xs btn-nowrap js-wq-check" data-wq-idx="${idx}" type="button">Chấm</button>
              </div>
            ` : `
              <div class="quiz-options" style="margin-top:8px;">
                ${q.options.map(opt => `<button class="quiz-option-btn js-wq-opt" data-wq-idx="${idx}" data-val="${escapeHtml(opt)}" type="button">${escapeHtml(opt)}</button>`).join('')}
              </div>
            `}
            <div class="status-banner info hidden js-wq-fb mt-xs" style="margin-bottom:0;"></div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function gradeWorkoutQuestion(idx, chosenVal) {
    const q = coachWorkoutItems[idx];
    const card = document.querySelector(`.workout-q-card[data-wq-idx="${idx}"]`);
    if (!q || !card || card.dataset.graded === '1') return;
    card.dataset.graded = '1';

    const ok = String(chosenVal || '').trim().toLowerCase() === String(q.answer || '').trim().toLowerCase();
    if (ok) coachWorkoutScore++;
    markWordRecentlyStudied(q.wordId, 'AI Workout', ok ? 'good' : 'need_review');

    const fb = card.querySelector('.js-wq-fb');
    if (fb) {
      fb.className = `status-banner ${ok ? 'success' : 'error'} js-wq-fb mt-xs`;
      fb.textContent = `${ok ? 'Chính xác!' : `Chưa đúng (đáp án: "${q.answer}").`} ${q.explanationVi}`;
    }
    const sc = document.getElementById('coach-score-label');
    if (sc) sc.textContent = `Đúng: ${coachWorkoutScore} / ${coachWorkoutItems.length}`;
  }


  // ================= SHARED: QUESTION TRANSLATION & MUST-LEARN VOCAB =================
  function isWordInBank(wordStr) {
    const low = String(wordStr || '').trim().toLowerCase();
    return Boolean(low) && state.words.some(w => w.word.trim().toLowerCase() === low);
  }

  function isWordSavedInQuestionNotebook(wordStr) {
    const low = String(wordStr || '').trim().toLowerCase();
    return Boolean(low) && state.words.some(w => w.word.trim().toLowerCase() === low && Boolean(w.savedFromQuestion));
  }

  function markWordRecentlyStudied(wordId, modeLabel, resultType = 'good') {
    const w = state.words.find(x => x.id === wordId);
    if (!w) return;
    w.recentlyStudiedAt = Date.now();
    w.lastStudyMode = modeLabel || 'Vừa ôn tập';
    w.lastStudyResult = resultType;
    if (resultType === 'need_review') {
      w.notebookMastered = false;
    }
    saveState();
  }

  function buildCleanSentenceFromQuestion(q) {
    const rawAns = String(q.answer || '').replace(/^[A-D]\.\s*/, '').trim();
    let sent = String(q.prompt || '')
      .replace(/^Chọn[^:]*:\s*"?/i, '')
      .replace(/"$/, '')
      .replace(/\[[A-D]\]\s*/g, '')
      .replace(/\s*\([^)]*\/[^)]*\)/g, '')
      .replace(/\s*\([a-z\s]+\)/gi, m => (m.includes('1') || m.includes('2') ? m : ''));
    if (sent.includes('_______') && rawAns) {
      const parts = rawAns.split(/\s*\/\s*/);
      if (parts.length > 1) {
        parts.forEach(p => { sent = sent.replace('_______', p); });
      } else {
        sent = sent.replace(/_______/g, rawAns);
      }
    }
    return sent.replace(/\s+/g, ' ').trim();
  }

  function buildQuestionStudyNotesHTML(q, options = {}) {
    if (!q) return '';
    const maskAnswer = Boolean(options.maskAnswerWord);
    const sourceLabel = options.sourceLabel || (q.part ? `Đề thi thử: Phần ${q.part}` : 'Câu hỏi luyện thì');
    const cleanAnsWord = String(q.answer || '').replace(/^[A-D]\.\s*/, '').trim().toLowerCase();
    const exampleSent = buildCleanSentenceFromQuestion(q);

    let transText = q.translationVi || '';
    if (maskAnswer && q.part === 5 && cleanAnsWord) {
      const escReg = cleanAnsWord.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
      transText = transText.replace(new RegExp(escReg, 'ig'), '[...]');
    }

    let vocabItems = Array.isArray(q.keyVocab) ? [...q.keyVocab] : [];
    if (maskAnswer && q.part === 5 && cleanAnsWord) {
      vocabItems = vocabItems.filter(v => v.word.toLowerCase() !== cleanAnsWord);
    }

    if (!transText && vocabItems.length === 0) return '';

    const unsavedCount = vocabItems.filter(v => !isWordSavedInQuestionNotebook(v.word)).length;

    return `
      <div class="q-study-notes">
        ${transText ? `
          <div class="q-translation-line">
            <strong>🇻🇳 Dịch nghĩa câu hỏi:</strong> ${escapeHtml(transText)}
          </div>
        ` : ''}

        ${vocabItems.length > 0 ? `
          <div>
            <div class="q-vocab-header" style="margin-bottom:8px;">
              <span>📌 Từ vựng nên học thuộc trong câu (${vocabItems.length} từ):</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                ${unsavedCount >= 2 ? `
                  <button class="btn-save-qvocab js-save-all-qvocab" type="button">📥 Lưu hết vào Sổ tay</button>
                ` : ''}
                <button class="btn-save-qvocab js-open-notebook-shortcut" type="button" style="background:transparent;">🔖 Mở Sổ Tay Ôn Riêng →</button>
              </div>
            </div>
            <div class="q-vocab-list">
              ${vocabItems.map(v => {
                const saved = isWordSavedInQuestionNotebook(v.word);
                return `
                  <div class="q-vocab-chip-card">
                    <div class="q-vocab-chip-main">
                      <div class="q-vocab-chip-word">
                        <span>${escapeHtml(v.word)}</span>
                        ${v.ipa ? `<span class="vocab-ipa" style="font-weight:500;font-size:0.78rem;">${escapeHtml(v.ipa)}</span>` : ''}
                        ${v.pos ? `<span class="badge badge-pos" style="font-size:0.68rem;padding:1px 6px;">${escapeHtml(v.pos)}</span>` : ''}
                      </div>
                      <div class="q-vocab-chip-meaning">→ ${escapeHtml(v.meaning)}</div>
                    </div>
                    <div class="q-vocab-chip-actions">
                      <button class="btn-icon js-speak-word" data-word="${escapeHtml(v.word)}" title="Nghe phát âm" type="button" style="width:30px;height:30px;font-size:0.85rem;">🔊</button>
                      <button
                        class="btn-save-qvocab js-save-qvocab ${saved ? 'saved' : ''}"
                        ${saved ? 'disabled' : ''}
                        data-word="${escapeHtml(v.word)}"
                        data-ipa="${escapeHtml(v.ipa || '')}"
                        data-pos="${escapeHtml(v.pos || 'vocab')}"
                        data-meaning="${escapeHtml(v.meaning)}"
                        data-example="${escapeHtml(exampleSent)}"
                        data-source="${escapeHtml(sourceLabel)}"
                        type="button"
                      >${saved ? '✓ Đã lưu sổ' : '➕ Lưu ôn riêng'}</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function saveWordFromQuestionBtn(btnEl, silent = false) {
    if (!btnEl || btnEl.disabled) return false;
    const word = (btnEl.dataset.word || '').trim();
    if (!word) return false;
    const sourceLabel = btnEl.dataset.source || 'Lưu từ câu hỏi';

    const existing = state.words.find(w => w.word.trim().toLowerCase() === word.toLowerCase());
    if (existing) {
      existing.savedFromQuestion = true;
      existing.questionSource = sourceLabel;
      existing.savedAt = Date.now();
      existing.notebookMastered = false;
      if (!existing.example && btnEl.dataset.example) existing.example = btnEl.dataset.example;
      if (!existing.ipa && btnEl.dataset.ipa) existing.ipa = btnEl.dataset.ipa;
    } else {
      state.words.unshift({
        id: uid(),
        word,
        ipa: btnEl.dataset.ipa || '',
        pos: btnEl.dataset.pos || 'vocab',
        level: 'B2',
        meaning: btnEl.dataset.meaning || '',
        example: btnEl.dataset.example || '',
        mnemonic: '',
        deck: 'Từ rút từ Câu hỏi & Đề thi',
        status: 'new',
        reps: 0,
        interval: 0,
        nextReview: Date.now(),
        savedFromQuestion: true,
        questionSource: sourceLabel,
        savedAt: Date.now(),
        notebookMastered: false
      });
    }

    saveState();
    syncAllDeckDropdowns();

    // Mark all buttons on screen for this word as saved
    document.querySelectorAll('.js-save-qvocab').forEach(b => {
      if ((b.dataset.word || '').trim().toLowerCase() === word.toLowerCase()) {
        b.classList.add('saved');
        b.disabled = true;
        b.textContent = '✓ Đã lưu sổ';
      }
    });

    if (!silent) {
      showToast(`🔖 Đã lưu "${word}" vào mục "Sổ Tay Ôn Riêng" (${sourceLabel})!`);
    }
    return true;
  }

  // ================= TAB 7: CORE TENSES & SEPARATE PER-TENSE DRILL =================
  function getTenseMasteryPct(tenseId) {
    const st = state.meta?.tenseStats?.[tenseId];
    if (!st || !st.total) return null;
    return Math.round((st.correct / st.total) * 100);
  }

  function recordTenseAttempt(tenseId, isCorrect) {
    if (!tenseId || tenseId === 'vocab') return;
    if (!state.meta.tenseStats) state.meta.tenseStats = {};
    if (!state.meta.tenseStats[tenseId]) {
      state.meta.tenseStats[tenseId] = { correct: 0, total: 0 };
    }
    state.meta.tenseStats[tenseId].total++;
    if (isCorrect) state.meta.tenseStats[tenseId].correct++;
    saveState();
  }

  function initTensesTab() {
    switchTenseSubView(state.tenseSubView || 'theory');
  }

  function switchTenseSubView(subView) {
    state.tenseSubView = subView;
    const isTheory = subView === 'theory';
    document.getElementById('btn-tense-view-theory').classList.toggle('active', isTheory);
    document.getElementById('btn-tense-view-drill').classList.toggle('active', !isTheory);
    document.getElementById('tense-group-filter-wrap').classList.toggle('hidden', !isTheory);
    document.getElementById('tense-theory-view').classList.toggle('hidden', !isTheory);
    document.getElementById('tense-drill-view').classList.toggle('hidden', isTheory);

    if (isTheory) {
      renderTensesTheoryGrid();
    } else {
      startPerTenseDrill(state.activeDrillTenseId || 'present_simple');
    }
  }

  function renderTensesTheoryGrid() {
    const group = document.getElementById('tense-group-filter').value || 'all';
    const tenses = (window.VocabTensesExam?.CORE_TENSES || []).filter(
      t => group === 'all' || t.group === group
    );
    const grid = document.getElementById('tenses-theory-grid');

    grid.innerHTML = tenses.map(t => {
      const pct = getTenseMasteryPct(t.id);
      const masteryBadge = pct !== null
        ? `<span class="badge ${pct >= 80 ? 'badge-status-mastered' : 'badge-status-learning'}">🏅 Đã luyện: ${pct}%</span>`
        : `<span class="badge badge-status-new">🆕 Chưa luyện</span>`;

      return `
        <article class="tense-card" data-tense-card="${escapeHtml(t.id)}">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <h3 style="font-size:1.18rem;">${escapeHtml(t.nameVi)}</h3>
                <span style="font-size:0.86rem;color:var(--text-muted);font-weight:600;">(${escapeHtml(t.nameEn)})</span>
              </div>
              <p style="font-size:0.85rem;color:var(--text-secondary);margin-top:3px;">${escapeHtml(t.summary)}</p>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <span class="badge badge-pos">${escapeHtml(t.frequency)}</span>
              ${masteryBadge}
            </div>
          </div>

          <div class="tense-formula-box">
            <div class="formula-row"><span class="formula-tag aff">(+)</span><span>${escapeHtml(t.formulas.aff)}</span></div>
            <div class="formula-row"><span class="formula-tag neg">(-)</span><span>${escapeHtml(t.formulas.neg)}</span></div>
            <div class="formula-row"><span class="formula-tag ques">(?)</span><span>${escapeHtml(t.formulas.ques)}</span></div>
          </div>

          <div>
            <div style="font-size:0.82rem;font-weight:700;margin-bottom:4px;">📌 Cách dùng trọng tâm:</div>
            <ul class="tense-usage-list">
              ${t.usages.map(u => `<li>${escapeHtml(u)}</li>`).join('')}
            </ul>
          </div>

          <div class="tense-trap-box">${escapeHtml(t.examTrap)}</div>

          <div>
            <div style="font-size:0.8rem;font-weight:700;color:var(--text-muted);margin-bottom:5px;">🔎 Dấu hiệu nhận biết trong đề thi:</div>
            <div class="signal-chips">
              ${t.signals.map(sig => `<span class="signal-chip">${escapeHtml(sig)}</span>`).join('')}
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:6px;">
            ${t.examples.map(ex => `
              <div class="vocab-example" style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-style:normal;">
                <div>
                  <strong>"${escapeHtml(ex.en)}"</strong>
                  <div style="font-size:0.8rem;color:var(--text-muted);">→ ${escapeHtml(ex.vi)}</div>
                </div>
                <button class="btn-icon js-speak-word" data-word="${escapeHtml(ex.en)}" title="Nghe câu ví dụ" type="button" style="flex-shrink:0;">🔊</button>
              </div>
            `).join('')}
          </div>

          <div id="ai-tense-ex-${escapeHtml(t.id)}" class="hidden"></div>

          <div style="margin-top:auto;padding-top:10px;border-top:1px dashed var(--border-color);display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <button class="btn btn-soft js-ai-tense-examples" data-tense="${escapeHtml(t.id)}" type="button">✨ AI Đặt Ví Dụ Với Từ Của Tôi</button>
            <button class="btn btn-primary js-jump-tense-drill" data-tense="${escapeHtml(t.id)}" type="button">🎯 Luyện Riêng Thì Này</button>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderDrillTensePills() {
    const bar = document.getElementById('drill-tense-pills');
    const tenses = window.VocabTensesExam?.CORE_TENSES || [];
    bar.innerHTML = tenses.map(t => {
      const pct = getTenseMasteryPct(t.id);
      const active = t.id === state.activeDrillTenseId ? 'active' : '';
      return `
        <button class="tense-select-pill ${active}" data-drill-tense="${escapeHtml(t.id)}" type="button">
          <span>${escapeHtml(t.nameVi)}</span>
          ${pct !== null ? `<span style="opacity:0.85;font-size:0.75rem;">(${pct}%)</span>` : ''}
        </button>
      `;
    }).join('');
  }

  function startPerTenseDrill(tenseId) {
    state.activeDrillTenseId = tenseId;
    const tenseObj = window.VocabTensesExam.getTenseById(tenseId);
    const typeFilter = document.getElementById('drill-type-filter').value || 'all';
    const rawList = window.VocabTensesExam.TENSE_DRILL_BANK[tenseId] || [];

    let filtered = rawList.filter(q => typeFilter === 'all' || q.type === typeFilter);
    if (filtered.length === 0) filtered = rawList;

    state.drillQueue = [...filtered];
    state.drillIndex = 0;
    state.drillCorrect = 0;

    renderDrillTensePills();

    const cheatEl = document.getElementById('drill-formula-cheat');
    cheatEl.innerHTML = `
      <div style="font-weight:800;margin-bottom:4px;font-family:inherit;color:var(--accent);">📐 Công thức ${escapeHtml(tenseObj.nameVi)} (${escapeHtml(tenseObj.nameEn)}):</div>
      <div class="formula-row"><span class="formula-tag aff">(+)</span><span>${escapeHtml(tenseObj.formulas.aff)}</span></div>
      <div class="formula-row"><span class="formula-tag neg">(-)</span><span>${escapeHtml(tenseObj.formulas.neg)}</span></div>
      <div class="formula-row"><span class="formula-tag ques">(?)</span><span>${escapeHtml(tenseObj.formulas.ques)}</span></div>
      <div style="font-family:inherit;font-size:0.8rem;color:var(--text-secondary);margin-top:4px;">${escapeHtml(tenseObj.examTrap)}</div>
    `;

    document.getElementById('drill-question-card').classList.remove('hidden');
    document.getElementById('drill-summary-card').classList.add('hidden');
    renderCurrentDrillQuestion();
  }

  function renderCurrentDrillQuestion() {
    const tenseObj = window.VocabTensesExam.getTenseById(state.activeDrillTenseId);
    const q = state.drillQueue[state.drillIndex];

    if (!q) {
      document.getElementById('drill-question-card').classList.add('hidden');
      const sumCard = document.getElementById('drill-summary-card');
      sumCard.classList.remove('hidden');
      const total = state.drillQueue.length;
      const pct = total ? Math.round((state.drillCorrect / total) * 100) : 0;
      document.getElementById('drill-summary-title').textContent =
        `Hoàn thành ${tenseObj.nameVi}: ${state.drillCorrect} / ${total} câu đúng (${pct}%)`;
      document.getElementById('drill-summary-desc').textContent = pct >= 80
        ? `🌟 Rất chắc kiến thức! Bạn đã nắm vững công thức và bẫy đề thi của thì ${tenseObj.nameVi}.`
        : `💪 Hãy xem lại bảng công thức của thì ${tenseObj.nameVi} và luyện thêm một lượt để đạt trên 80% nhé!`;
      renderDrillTensePills();
      return;
    }

    document.getElementById('drill-tense-badge').textContent =
      `🎯 Đang luyện riêng: ${tenseObj.nameVi} (${q.type === 'fill' ? 'Chia động từ' : 'Trắc nghiệm'})`;
    document.getElementById('drill-q-counter').textContent = `Câu ${state.drillIndex + 1} / ${state.drillQueue.length}`;
    document.getElementById('drill-prompt-text').textContent = q.prompt;

    const mcqArea = document.getElementById('drill-mcq-area');
    const fillArea = document.getElementById('drill-fill-area');
    document.getElementById('drill-feedback-box').classList.add('hidden');
    document.getElementById('btn-drill-next').classList.add('hidden');
    document.getElementById('btn-drill-ai-deep').classList.add('hidden');

    if (q.type === 'mcq') {
      mcqArea.classList.remove('hidden');
      fillArea.classList.add('hidden');
      const letters = ['A', 'B', 'C', 'D'];
      mcqArea.innerHTML = q.options.map((opt, i) => `
        <button class="quiz-option-btn js-drill-mcq-opt" data-opt="${escapeHtml(opt)}" type="button">
          <strong>${letters[i]}.</strong> ${escapeHtml(opt)}
        </button>
      `).join('');
    } else {
      mcqArea.classList.add('hidden');
      fillArea.classList.remove('hidden');
      document.getElementById('drill-verb-hint').textContent = `✍️ Chia động từ trong ngoặc: (${q.verbHint})`;
      const inp = document.getElementById('drill-fill-input');
      inp.value = '';
      inp.disabled = false;
      document.getElementById('btn-drill-check-fill').disabled = false;
    }

    const notesBox = document.getElementById('drill-study-notes-box');
    const alwaysShow = document.getElementById('chk-drill-show-trans').checked;
    notesBox.innerHTML = buildQuestionStudyNotesHTML(q, { sourceLabel: `Luyện thì: ${tenseObj.nameVi}` });
    notesBox.classList.toggle('hidden', !alwaysShow);
  }

  function showDrillFeedback(q, isCorrect, userAns) {
    state.lastDrillUserAns = userAns;
    if (isCorrect) state.drillCorrect++;
    recordTenseAttempt(state.activeDrillTenseId, isCorrect);
    renderDrillTensePills();

    const fb = document.getElementById('drill-feedback-box');
    fb.classList.remove('hidden');
    fb.className = `status-banner ${isCorrect ? 'success' : 'info'}`;
    fb.style.display = 'block';
    fb.innerHTML = `
      <div style="font-weight:800;margin-bottom:4px;">
        ${isCorrect ? '✅ Chính xác!' : `❌ Chưa chính xác — Đáp án đúng là: "${escapeHtml(q.answer)}"`}
      </div>
      <div style="font-size:0.83rem;margin-bottom:4px;"><strong>🔎 Dấu hiệu:</strong> ${escapeHtml(q.signal)}</div>
      <div style="font-size:0.87rem;"><strong>📖 Giải thích ngữ pháp:</strong> ${escapeHtml(q.explanation)}</div>
    `;

    // Always reveal translation & must-learn vocabulary once answered
    const notesBox = document.getElementById('drill-study-notes-box');
    if (!notesBox.innerHTML.trim()) {
      notesBox.innerHTML = buildQuestionStudyNotesHTML(q);
    }
    notesBox.classList.remove('hidden');

    document.getElementById('btn-drill-next').classList.remove('hidden');
    document.getElementById('btn-drill-ai-deep').classList.remove('hidden');
  }

  // ================= TAB 8: REALISTIC 5-PART TIMED MOCK EXAM =================
  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function initExamTab() {
    const best = state.meta?.bestExamScore;
    const badge = document.getElementById('exam-best-badge');
    if (best && typeof best.score10 === 'number') {
      badge.innerHTML = `🏆 Điểm cao nhất: <strong>${best.score10.toFixed(1)} / 10</strong>`;
    } else {
      badge.innerHTML = `🏆 Điểm cao nhất: <strong>Chưa thi</strong>`;
    }
  }

  function stopExamTimer() {
    if (state.examTimerId) {
      clearInterval(state.examTimerId);
      state.examTimerId = null;
    }
  }

  function startRealMockExam() {
    stopExamTimer();
    const mode = document.getElementById('exam-mode-select').value || 'standard';
    const paper = window.VocabTensesExam.generateMockExam(mode, state.words);

    state.exam = {
      paper,
      currentIndex: 0,
      answers: {},
      flagged: new Set(),
      remainingSec: paper.durationSec,
      startedAt: Date.now(),
      submitted: false,
      gradedItems: []
    };

    document.getElementById('exam-lobby-box').classList.add('hidden');
    document.getElementById('exam-result-box').classList.add('hidden');
    document.getElementById('exam-room-box').classList.remove('hidden');

    updateExamTimerUI();
    state.examTimerId = setInterval(() => {
      if (!state.exam || state.exam.submitted) {
        stopExamTimer();
        return;
      }
      state.exam.remainingSec--;
      updateExamTimerUI();
      if (state.exam.remainingSec <= 0) {
        showToast('⏰ Đã hết thời gian làm bài! Hệ thống tự động nộp bài.');
        submitMockExam();
      }
    }, 1000);

    renderExamQuestion();
    renderExamPalette();
  }

  function updateExamTimerUI() {
    if (!state.exam) return;
    const timerCard = document.getElementById('exam-timer-card');
    const digits = document.getElementById('exam-timer-display');
    digits.textContent = formatMMSS(state.exam.remainingSec);
    timerCard.classList.toggle('urgent', state.exam.remainingSec <= 120);
  }

  function formatExamPromptHTML(q) {
    let safe = escapeHtml(q.prompt);
    if (q.type === 'error_id') {
      safe = safe.replace(/\[([A-D])\]/g, '<span class="exam-underlined-tag">[$1]</span>');
    }
    safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong><u>$1</u></strong>');
    return safe;
  }

  function formatPassageHTML(rawPassage, activeBlank) {
    const safe = escapeHtml(rawPassage);
    return safe.replace(/\*\*\((\d+)\)\s*_______\*\*/g, (_, num) => {
      const isCurrent = Number(num) === Number(activeBlank);
      const style = isCurrent
        ? 'background:var(--accent);color:#fff;padding:2px 8px;border-radius:6px;font-weight:800;'
        : 'background:var(--accent-soft);color:var(--accent);padding:1px 6px;border-radius:5px;font-weight:700;';
      return `<span style="${style}">(${num}) _______</span>`;
    });
  }

  function renderExamPalette() {
    if (!state.exam) return;
    const questions = state.exam.paper.questions;
    const answeredCount = questions.filter(q => (state.exam.answers[q.number] || '').trim().length > 0).length;

    document.getElementById('exam-answered-count').textContent = `${answeredCount}/${questions.length}`;
    document.getElementById('exam-flagged-count').textContent = state.exam.flagged.size;

    const grid = document.getElementById('exam-palette-grid');
    grid.innerHTML = questions.map((q, idx) => {
      const classes = ['palette-btn'];
      if ((state.exam.answers[q.number] || '').trim()) classes.push('answered');
      if (state.exam.flagged.has(q.number)) classes.push('flagged');
      if (idx === state.exam.currentIndex) classes.push('current');
      return `<button class="${classes.join(' ')}" data-exam-jump="${idx}" type="button">${q.number}</button>`;
    }).join('');
  }

  function renderExamQuestion() {
    if (!state.exam) return;
    const questions = state.exam.paper.questions;
    const q = questions[state.exam.currentIndex];
    if (!q) return;

    document.getElementById('exam-part-banner').textContent = q.partTitle;
    document.getElementById('exam-q-index-label').textContent = `Câu ${q.number} / ${questions.length}`;

    const flagBtn = document.getElementById('btn-exam-flag');
    const isFlagged = state.exam.flagged.has(q.number);
    flagBtn.textContent = isFlagged ? '🚩 Đã đặt cờ' : '🏳️ Đặt cờ xem lại';
    flagBtn.className = `btn ${isFlagged ? 'btn-soft' : 'btn-secondary'}`;

    // Reading passage in Part 4
    const passageBox = document.getElementById('exam-passage-container');
    if (q.type === 'cloze_passage' && q.passageText) {
      passageBox.classList.remove('hidden');
      passageBox.innerHTML = `
        <div style="font-size:0.8rem;font-weight:800;color:var(--accent);margin-bottom:6px;">📖 ĐỌC ĐOẠN VĂN SAU VÀ CHỌN ĐÁP ÁN CHO Ô TRỐNG (${q.blankNum}):</div>
        <div>${formatPassageHTML(q.passageText, q.blankNum)}</div>
      `;
    } else {
      passageBox.classList.add('hidden');
    }

    document.getElementById('exam-question-prompt').innerHTML = formatExamPromptHTML(q);

    const mcqBox = document.getElementById('exam-mcq-choices');
    const fillWrap = document.getElementById('exam-fill-wrap');
    const savedAns = state.exam.answers[q.number] || '';

    if (q.type === 'fill') {
      mcqBox.classList.add('hidden');
      fillWrap.classList.remove('hidden');
      document.getElementById('exam-fill-hint').textContent = `✍️ Chia động từ trong ngoặc: (${q.verbHint})`;
      document.getElementById('exam-fill-input').value = savedAns;
    } else {
      fillWrap.classList.add('hidden');
      mcqBox.classList.remove('hidden');
      mcqBox.innerHTML = q.options.map(opt => `
        <button class="exam-choice-btn ${savedAns === opt ? 'selected' : ''}" data-exam-opt="${escapeHtml(opt)}" type="button">
          ${escapeHtml(opt)}
        </button>
      `).join('');
    }

    document.getElementById('btn-exam-prev').disabled = state.exam.currentIndex === 0;
    document.getElementById('btn-exam-next').disabled = state.exam.currentIndex === questions.length - 1;

    const liveNotes = document.getElementById('exam-live-study-notes');
    const helperBtn = document.getElementById('btn-exam-toggle-helper');
    liveNotes.innerHTML = buildQuestionStudyNotesHTML(q, { maskAnswerWord: true });
    if (state.exam.showLiveHelper) {
      liveNotes.classList.remove('hidden');
      helperBtn.textContent = '🙈 Ẩn dịch & từ vựng';
    } else {
      liveNotes.classList.add('hidden');
      helperBtn.textContent = '🌐 Xem dịch & từ vựng câu này';
    }
  }

  function submitMockExam() {
    if (!state.exam || state.exam.submitted) return;
    stopExamTimer();
    state.exam.submitted = true;

    const questions = state.exam.paper.questions;
    const elapsedSec = Math.max(1, Math.round((Date.now() - state.exam.startedAt) / 1000));

    let correctCount = 0;
    const partStats = {};
    const tenseStats = {};

    const graded = questions.map(q => {
      const userAns = (state.exam.answers[q.number] || '').trim();
      const isCorrect = q.type === 'fill'
        ? window.VocabTensesExam.checkVerbFillAnswer(userAns, q.accepted, q.answer)
        : userAns === q.answer;

      if (isCorrect) correctCount++;
      recordTenseAttempt(q.tenseId, isCorrect);

      if (!partStats[q.part]) {
        partStats[q.part] = { title: q.partTitle.split('(')[0].trim(), correct: 0, total: 0 };
      }
      partStats[q.part].total++;
      if (isCorrect) partStats[q.part].correct++;

      const tKey = q.tenseId || 'vocab';
      if (!tenseStats[tKey]) tenseStats[tKey] = { correct: 0, total: 0 };
      tenseStats[tKey].total++;
      if (isCorrect) tenseStats[tKey].correct++;

      return { ...q, userAns, isCorrect };
    });

    state.exam.gradedItems = graded;

    const total = questions.length;
    const score10 = Number(((correctCount / total) * 10).toFixed(1));
    const pct = Math.round((correctCount / total) * 100);

    if (!state.meta.bestExamScore || score10 > state.meta.bestExamScore.score10) {
      state.meta.bestExamScore = { score10, mode: state.exam.paper.mode };
      saveState();
    }

    const gradeText = score10 >= 9.0 ? '🏆 XUẤT SẮC'
      : score10 >= 8.0 ? '🌟 GIỎI'
      : score10 >= 6.5 ? '👍 KHÁ'
      : score10 >= 5.0 ? '📘 ĐẠT YÊU CẦU'
      : '💪 CẦN ÔN LUYỆN THÊM';

    document.getElementById('exam-room-box').classList.add('hidden');
    document.getElementById('exam-result-box').classList.remove('hidden');

    document.getElementById('exam-grade-badge').textContent = `XẾP LOẠI: ${gradeText}`;
    document.getElementById('exam-score-10').textContent = `${score10.toFixed(1)} / 10 điểm`;
    document.getElementById('exam-score-detail').textContent =
      `Đúng ${correctCount} / ${total} câu (${pct}%) • Thời gian hoàn thành: ${formatMMSS(elapsedSec)} • ${state.exam.paper.title}`;

    // Part breakdown
    document.getElementById('exam-part-breakdown').innerHTML = Object.values(partStats).map(ps => {
      const pPct = Math.round((ps.correct / ps.total) * 100);
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;background:var(--bg-subtle);border-radius:8px;">
          <span style="font-weight:600;">${escapeHtml(ps.title)}</span>
          <span class="badge ${pPct >= 75 ? 'badge-status-mastered' : 'badge-status-learning'}">${ps.correct}/${ps.total} (${pPct}%)</span>
        </div>
      `;
    }).join('');

    // Tense diagnostic & 1-click drill jump
    document.getElementById('exam-tense-breakdown').innerHTML = Object.entries(tenseStats).map(([tKey, ts]) => {
      const isVocab = tKey === 'vocab';
      const label = isVocab ? '📚 Từ vựng ngữ cảnh & đồng nghĩa' : window.VocabTensesExam.getTenseById(tKey).nameVi;
      const allRight = ts.correct === ts.total;
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;background:var(--bg-subtle);border-radius:8px;flex-wrap:wrap;">
          <span><strong>${escapeHtml(label)}:</strong> đúng ${ts.correct}/${ts.total}</span>
          ${allRight
            ? `<span class="badge badge-status-mastered">✅ Vững vàng</span>`
            : isVocab
              ? `<button class="btn btn-soft" style="padding:4px 10px;font-size:0.78rem;" type="button" onclick="document.querySelector('[data-tab=flashcards]').click()">🃏 Ôn Flashcards</button>`
              : `<button class="btn btn-soft js-jump-tense-drill" data-tense="${escapeHtml(tKey)}" style="padding:4px 10px;font-size:0.78rem;" type="button">🎯 Luyện riêng thì này</button>`
          }
        </div>
      `;
    }).join('');

    document.getElementById('exam-review-filter').value = 'all';
    renderExamReviewList();
    initExamTab();
  }

  function renderExamReviewList() {
    if (!state.exam?.gradedItems) return;
    const filter = document.getElementById('exam-review-filter').value || 'all';
    const items = state.exam.gradedItems.filter(it => filter === 'all' || !it.isCorrect);
    const box = document.getElementById('exam-review-list');

    if (items.length === 0) {
      box.innerHTML = `<div style="text-align:center;padding:24px;color:var(--success);font-weight:700;">🎉 Tuyệt vời! Bạn không làm sai câu nào!</div>`;
      return;
    }

    let shownPart4PassageTrans = false;
    box.innerHTML = items.map(it => {
      let passageTransBanner = '';
      if (it.part === 4 && !shownPart4PassageTrans && it.passageTranslationVi) {
        shownPart4PassageTrans = true;
        passageTransBanner = `
          <div class="exam-passage-box" style="margin-bottom:12px;">
            <div style="font-size:0.82rem;font-weight:800;color:var(--accent);margin-bottom:4px;">📖 BẢN DỊCH TOÀN ĐOẠN VĂN ĐỌC ĐIỀN KHUYẾT (PHẦN 4):</div>
            <div style="font-size:0.88rem;">${escapeHtml(it.passageTranslationVi)}</div>
          </div>
        `;
      }
      return `
        ${passageTransBanner}
        <div class="review-item ${it.isCorrect ? 'is-correct' : 'is-wrong'}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
            <span style="font-weight:800;font-size:0.88rem;">Câu ${it.number} • ${escapeHtml(it.partTitle.split('(')[0].trim())}</span>
            <span class="badge ${it.isCorrect ? 'badge-status-mastered' : 'badge-status-learning'}">
              ${it.isCorrect ? '✅ Đúng' : '❌ Sai / Bỏ trống'}
            </span>
          </div>
          <div style="font-weight:600;margin-bottom:8px;">${formatExamPromptHTML(it)}</div>
          <div style="font-size:0.86rem;margin-bottom:6px;">
            <span>Bài làm của bạn: <strong style="color:${it.isCorrect ? 'var(--success)' : 'var(--danger)'};">${escapeHtml(it.userAns || '(Bỏ trống)')}</strong></span>
            ${!it.isCorrect ? ` • <span>Đáp án chuẩn: <strong style="color:var(--success);">${escapeHtml(it.answer)}</strong></span>` : ''}
          </div>
          <div class="vocab-mnemonic" id="exam-exp-${it.number}">
            📖 <strong>Lời giải ngữ pháp:</strong> ${escapeHtml(it.explanation)}
          </div>
          ${buildQuestionStudyNotesHTML(it, { sourceLabel: `Đề thi thử • Phần ${it.part} (Câu ${it.number})` })}
          ${!it.isCorrect ? `
            <div style="margin-top:10px;">
              <button class="btn btn-soft js-exam-ai-explain" data-qnum="${it.number}" style="padding:5px 11px;font-size:0.8rem;" type="button">🤖 Nhờ Gia Sư AI Giải Thích Sâu Hơn</button>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  }

  // ================= TAB 9: DEDICATED NOTEBOOK & SEPARATE REVIEW =================
  function getNotebookWords(filterMode) {
    const mode = filterMode || state.nbFilter || 'all';
    let list = [];

    if (mode === 'question') {
      list = state.words.filter(w => Boolean(w.savedFromQuestion));
      list.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
    } else if (mode === 'recent') {
      list = state.words.filter(w => Boolean(w.recentlyStudiedAt));
      list.sort((a, b) => (b.recentlyStudiedAt || 0) - (a.recentlyStudiedAt || 0));
    } else if (mode === 'unmastered') {
      list = state.words.filter(w => (w.savedFromQuestion || w.recentlyStudiedAt) && !w.notebookMastered);
      list.sort((a, b) => Math.max(b.savedAt || 0, b.recentlyStudiedAt || 0) - Math.max(a.savedAt || 0, a.recentlyStudiedAt || 0));
    } else {
      list = state.words.filter(w => Boolean(w.savedFromQuestion || w.recentlyStudiedAt));
      list.sort((a, b) => Math.max(b.savedAt || 0, b.recentlyStudiedAt || 0) - Math.max(a.savedAt || 0, a.recentlyStudiedAt || 0));
    }
    return list;
  }

  function updateNotebookCountsUI() {
    const allLen = getNotebookWords('all').length;
    const qLen = getNotebookWords('question').length;
    const rLen = getNotebookWords('recent').length;
    const uLen = getNotebookWords('unmastered').length;

    document.getElementById('nb-cnt-all').textContent = allLen;
    document.getElementById('nb-cnt-question').textContent = qLen;
    document.getElementById('nb-cnt-recent').textContent = rLen;
    document.getElementById('nb-cnt-unmastered').textContent = uLen;

    document.querySelectorAll('[data-nb-filter]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.nbFilter === state.nbFilter);
    });
  }

  function formatRelativeTime(ts) {
    if (!ts) return '';
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return 'vừa xong';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)} phút trước`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} giờ trước`;
    return `${Math.floor(diffSec / 86400)} ngày trước`;
  }

  function initNotebookTab() {
    updateNotebookCountsUI();
    switchNotebookSubView(state.nbSubView || 'list');
  }

  function switchNotebookSubView(subView) {
    state.nbSubView = subView;
    const isList = subView === 'list';
    document.getElementById('btn-nb-view-list').classList.toggle('active', isList);
    document.getElementById('btn-nb-view-practice').classList.toggle('active', !isList);
    document.getElementById('nb-list-view').classList.toggle('hidden', !isList);
    document.getElementById('nb-practice-view').classList.toggle('hidden', isList);
    document.getElementById('btn-nb-quick-practice-cta').classList.toggle('hidden', !isList);

    updateNotebookCountsUI();
    if (isList) {
      renderNotebookList();
    } else {
      initNotebookPractice();
    }
  }

  function renderNotebookList() {
    const words = getNotebookWords(state.nbFilter);
    const grid = document.getElementById('nb-cards-grid');
    const empty = document.getElementById('nb-empty-box');

    if (words.length === 0) {
      grid.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }

    empty.classList.add('hidden');
    grid.innerHTML = words.map(w => {
      const tags = [];
      if (w.savedFromQuestion) {
        const t = formatRelativeTime(w.savedAt);
        tags.push(`<span class="nb-source-tag">📌 ${escapeHtml(w.questionSource || 'Lưu từ câu hỏi')}${t ? ` • ${t}` : ''}</span>`);
      }
      if (w.recentlyStudiedAt) {
        const t = formatRelativeTime(w.recentlyStudiedAt);
        const isWeak = w.lastStudyResult === 'need_review';
        tags.push(`<span class="nb-source-tag ${isWeak ? 'weak' : 'recent'}">${isWeak ? '⚠️ Cần ôn lại' : '🕒 Vừa học'}: ${escapeHtml(w.lastStudyMode || 'Ôn tập')}${t ? ` • ${t}` : ''}</span>`);
      }

      return `
        <article class="vocab-card" data-nb-id="${escapeHtml(w.id)}">
          <div style="display:flex;flex-wrap:wrap;gap:6px;">${tags.join('')}</div>

          <div class="vocab-card-top">
            <div>
              <div class="vocab-word-group">
                <span class="vocab-word">${escapeHtml(w.word)}</span>
                ${w.ipa ? `<span class="vocab-ipa">${escapeHtml(w.ipa)}</span>` : ''}
                ${w.pos ? `<span class="badge badge-pos">${escapeHtml(w.pos)}</span>` : ''}
              </div>
            </div>
            <button class="btn-icon js-speak-word" data-word="${escapeHtml(w.word)}" title="Nghe phát âm" aria-label="Nghe phát âm ${escapeHtml(w.word)}" type="button">${UI_ICONS.speak}</button>
          </div>

          <div class="vocab-meaning">${escapeHtml(w.meaning)}</div>
          ${w.example ? `<div class="vocab-example">"${escapeHtml(w.example)}"</div>` : ''}

          <div class="vocab-card-footer" style="gap:8px;flex-wrap:wrap;">
            <button class="btn ${w.notebookMastered ? 'btn-soft' : 'btn-secondary'} js-nb-toggle-master" data-id="${escapeHtml(w.id)}" style="padding:5px 10px;font-size:0.78rem;" type="button">
              ${w.notebookMastered ? '✅ Đã thuộc trong sổ' : '⭕ Đánh dấu Đã thuộc'}
            </button>
            <button class="btn btn-danger-ghost js-nb-remove" data-id="${escapeHtml(w.id)}" style="font-size:0.78rem;" type="button">✕ Bỏ khỏi sổ</button>
          </div>
        </article>
      `;
    }).join('');
  }

  function initNotebookPractice() {
    const words = getNotebookWords(state.nbFilter);
    state.nbQueue = [...words];
    state.nbIndex = 0;
    state.nbCardFlipped = false;

    const filterNames = {
      all: 'Tất cả từ trong Sổ tay',
      question: 'Từ lưu từ Câu hỏi & Đề thi',
      recent: 'Từ vừa học gần đây',
      unmastered: 'Từ chưa thuộc / Cần ôn kỹ'
    };
    document.getElementById('nb-practice-scope-label').textContent =
      `🎯 Đang ôn riêng: ${filterNames[state.nbFilter] || 'Sổ tay'} (${words.length} từ)`;

    document.querySelectorAll('[data-nb-pmode]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.nbPmode === state.nbPracticeMode);
    });

    const isEmpty = words.length === 0;
    document.getElementById('nb-practice-empty').classList.toggle('hidden', !isEmpty);
    document.getElementById('nb-pmode-cards-box').classList.toggle('hidden', isEmpty || state.nbPracticeMode !== 'cards');
    document.getElementById('nb-pmode-quiz-box').classList.toggle('hidden', isEmpty || state.nbPracticeMode !== 'quiz');
    document.getElementById('nb-pmode-cloze-box').classList.toggle('hidden', isEmpty || state.nbPracticeMode !== 'cloze');

    if (isEmpty) return;

    if (state.nbPracticeMode === 'cards') renderNotebookFlipCard();
    if (state.nbPracticeMode === 'quiz') startNotebookQuiz();
    if (state.nbPracticeMode === 'cloze') renderNotebookCloze();
  }

  function renderNotebookFlipCard() {
    if (state.nbQueue.length === 0) return;
    if (state.nbIndex >= state.nbQueue.length) state.nbIndex = 0;
    if (state.nbIndex < 0) state.nbIndex = state.nbQueue.length - 1;

    const w = state.nbQueue[state.nbIndex];
    document.getElementById('nb-card-counter').textContent =
      `Thẻ ${state.nbIndex + 1} / ${state.nbQueue.length} • ${w.notebookMastered ? '✅ Đã thuộc' : '📖 Đang ôn riêng'}`;

    const box = document.getElementById('nb-flip-card');
    const srcLabel = w.savedFromQuestion
      ? `📌 ${w.questionSource || 'Lưu từ câu hỏi'}`
      : `🕒 ${w.lastStudyMode || 'Từ vừa học'}`;

    if (!state.nbCardFlipped) {
      box.innerHTML = `
        <span class="nb-source-tag">${escapeHtml(srcLabel)}</span>
        <div style="font-size:2.2rem;font-weight:800;margin-top:4px;">${escapeHtml(w.word)}</div>
        <div style="color:var(--text-muted);font-size:0.95rem;">${escapeHtml(w.ipa || '')} ${w.pos ? `• (${escapeHtml(w.pos)})` : ''}</div>
        <button class="btn btn-soft js-speak-word" data-word="${escapeHtml(w.word)}" type="button" style="margin-top:4px;">🔊 Nghe phát âm</button>
        <div style="font-size:0.8rem;color:var(--text-muted);margin-top:8px;">👆 Nhấp vào thẻ để lật xem nghĩa &amp; câu gốc</div>
      `;
    } else {
      box.innerHTML = `
        <span class="nb-source-tag">${escapeHtml(w.word)} ${w.ipa ? escapeHtml(w.ipa) : ''}</span>
        <div style="font-size:1.5rem;font-weight:800;color:var(--accent);">${escapeHtml(w.meaning)}</div>
        ${w.example ? `<div class="vocab-example" style="max-width:520px;font-size:0.95rem;">"${escapeHtml(w.example)}"</div>` : ''}
        ${w.mnemonic ? `<div class="vocab-mnemonic" style="max-width:520px;">💡 ${escapeHtml(w.mnemonic)}</div>` : ''}
        <div style="font-size:0.78rem;color:var(--text-muted);margin-top:6px;">👆 Nhấp để lật lại mặt trước</div>
      `;
    }
  }

  function startNotebookQuiz() {
    const pool = shuffleArray(state.nbQueue);
    state.nbQuizList = pool.map((w, idx) => {
      const enToVi = idx % 2 === 0;
      const distractors = buildQuizDistractors(w, enToVi ? 'en-vi' : 'vi-en');
      return {
        wordObj: w,
        enToVi,
        prompt: enToVi ? w.word : w.meaning,
        sub: enToVi
          ? `${w.ipa || ''} (${w.pos || 'vocab'}) — Chọn nghĩa đúng:`
          : `(${w.pos || 'vocab'}) — Chọn từ tiếng Anh đúng:`,
        correct: enToVi ? w.meaning : w.word,
        options: shuffleArray([enToVi ? w.meaning : w.word, ...distractors])
      };
    });
    state.nbQuizIndex = 0;
    state.nbQuizScore = 0;
    renderNotebookQuizItem();
  }

  function renderNotebookQuizItem() {
    const q = state.nbQuizList[state.nbQuizIndex];
    if (!q) {
      startNotebookQuiz();
      return;
    }
    const w = q.wordObj;
    document.getElementById('nb-quiz-source-badge').textContent = w.savedFromQuestion
      ? `📌 ${w.questionSource || 'Lưu từ câu hỏi'}`
      : `🕒 ${w.lastStudyMode || 'Từ vừa học'}`;
    document.getElementById('nb-quiz-counter').textContent =
      `Câu ${state.nbQuizIndex + 1} / ${state.nbQuizList.length} • Đúng: ${state.nbQuizScore}`;
    document.getElementById('nb-quiz-prompt').textContent = q.prompt;
    document.getElementById('nb-quiz-sub').textContent = q.sub;
    document.getElementById('nb-quiz-feedback').classList.add('hidden');
    document.getElementById('btn-nb-quiz-next').classList.add('hidden');

    document.getElementById('nb-quiz-options').innerHTML = q.options.map(opt => `
      <button class="quiz-option-btn js-nb-quiz-opt" data-opt="${escapeHtml(opt)}" type="button">${escapeHtml(opt)}</button>
    `).join('');
  }

  function renderNotebookCloze() {
    if (state.nbQueue.length === 0) return;
    if (state.nbIndex >= state.nbQueue.length) state.nbIndex = 0;
    const w = state.nbQueue[state.nbIndex];
    state.nbClozeReveal = 1;

    document.getElementById('nb-cloze-source-badge').textContent = w.savedFromQuestion
      ? `📌 ${w.questionSource || 'Lưu từ câu hỏi'}`
      : `🕒 ${w.lastStudyMode || 'Từ vừa học'}`;
    document.getElementById('nb-cloze-counter').textContent = `Từ ${state.nbIndex + 1} / ${state.nbQueue.length}`;
    document.getElementById('nb-cloze-meaning').textContent = `Nghĩa: ${w.meaning} (${w.pos || 'vocab'})`;

    const baseSent = w.example || `Remember to use the term "${w.word}" accurately in context.`;
    const escWord = w.word.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
    const inflectedReg = new RegExp(`\\b${escWord}[a-z]*\\b`, 'ig');
    const maskedSent = inflectedReg.test(baseSent)
      ? baseSent.replace(new RegExp(`\\b${escWord}[a-z]*\\b`, 'ig'), '_______')
      : `${baseSent} (Điền từ: _______)`;

    document.getElementById('nb-cloze-sentence').textContent = maskedSent;
    document.getElementById('nb-cloze-mask').textContent = buildMask(w.word, state.nbClozeReveal);
    document.getElementById('nb-cloze-input').value = '';
    document.getElementById('nb-cloze-feedback').classList.add('hidden');
  }

  function checkNotebookCloze() {
    const w = state.nbQueue[state.nbIndex];
    if (!w) return;
    const typed = document.getElementById('nb-cloze-input').value.trim();
    const fb = document.getElementById('nb-cloze-feedback');
    fb.classList.remove('hidden');

    if (typed.toLowerCase() === w.word.toLowerCase()) {
      w.notebookMastered = true;
      saveState();
      updateNotebookCountsUI();
      speakText(w.word);
      fb.className = 'status-banner success';
      fb.textContent = `🎉 Chính xác! "${w.word}" (${w.ipa || ''}) — Đã đánh dấu thuộc lòng trong Sổ tay!`;
      document.getElementById('nb-cloze-mask').textContent = w.word.split('').join(' ');
    } else {
      w.notebookMastered = false;
      w.lastStudyResult = 'need_review';
      saveState();
      updateNotebookCountsUI();
      fb.className = 'status-banner info';
      fb.textContent = `⚠️ Chưa khớp ("${typed || '...'}"). Bấm "💡 Gợi ý ký tự" hoặc nghe lại phát âm nhé!`;
    }
  }

  // ================= AI SETTINGS MODAL =================
  function openAISettingsModal() {
    const s = window.VocabAIEngine.getSettings();
    document.getElementById('ai-provider-select').value = s.provider || 'smart-local';
    document.getElementById('ai-api-key-input').value = s.apiKey || '';
    document.getElementById('ai-model-input').value = s.model || 'gemini-3.5-flash-lite';
    document.getElementById('ai-baseurl-input').value = s.baseUrl || 'https://api.openai.com/v1';
    document.getElementById('ai-test-result').classList.add('hidden');
    toggleAIProviderFields();
    document.getElementById('ai-settings-modal').classList.add('open');
  }

  function toggleAIProviderFields() {
    const provider = document.getElementById('ai-provider-select').value;
    const isLocal = provider === 'smart-local';
    document.getElementById('ai-key-group').classList.toggle('hidden', isLocal);
    document.getElementById('ai-model-group').classList.toggle('hidden', isLocal);
    document.getElementById('ai-baseurl-group').classList.toggle('hidden', provider !== 'openai');

    const modelInput = document.getElementById('ai-model-input');
    const curModel = modelInput.value.trim();
    if (provider === 'gemini' && !curModel.startsWith('gemini-')) {
      modelInput.value = 'gemini-3.5-flash-lite';
    } else if (provider === 'openai' && (!curModel || curModel.startsWith('gemini-') || curModel.startsWith('hybrid-'))) {
      modelInput.value = 'gpt-4o-mini';
    }
  }

  function readModalAISettings() {
    return {
      provider: document.getElementById('ai-provider-select').value,
      apiKey: document.getElementById('ai-api-key-input').value.trim(),
      model: document.getElementById('ai-model-input').value.trim(),
      baseUrl: document.getElementById('ai-baseurl-input').value.trim()
    };
  }

  // ================= EVENT BINDINGS =================
  function bindEvents() {
    // Tabs
    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Global sound toggle
    document.getElementById('btn-sound-toggle')?.addEventListener('click', () => {
      setSoundEnabled(!isSoundEnabled(), true);
    });

    // Theme toggle
    document.getElementById('btn-theme-toggle').addEventListener('click', () => {
      applyTheme(state.meta.theme === 'dark' ? 'light' : 'dark');
    });

    // Dashboard filters & actions
    document.getElementById('search-input').addEventListener('input', renderDashboard);
    document.getElementById('filter-deck').addEventListener('change', renderDashboard);
    document.getElementById('filter-status').addEventListener('change', renderDashboard);
    document.getElementById('btn-go-upload').addEventListener('click', () => switchTab('upload'));
    document.getElementById('btn-export-csv').addEventListener('click', exportToCSV);

    document.getElementById('btn-open-add-word').addEventListener('click', () => {
      document.getElementById('quick-add-box').classList.toggle('hidden');
    });
    document.getElementById('btn-cancel-single-word').addEventListener('click', () => {
      document.getElementById('quick-add-box').classList.add('hidden');
    });

    document.getElementById('btn-ai-autofill-single').addEventListener('click', async () => {
      const rawWord = document.getElementById('add-word').value.trim();
      if (!rawWord) {
        showToast('⚠️ Hãy gõ từ tiếng Anh trước rồi nhấn AI tự điền!');
        return;
      }
      const btn = document.getElementById('btn-ai-autofill-single');
      btn.disabled = true;
      btn.textContent = '⏳ AI đang tra cứu...';
      try {
        const [enriched] = await window.VocabAIEngine.enrichWordList([{ word: rawWord }]);
        if (enriched) {
          document.getElementById('add-meaning').value = enriched.meaning || '';
          document.getElementById('add-ipa').value = enriched.ipa || '';
          document.getElementById('add-pos').value = enriched.pos || '';
          document.getElementById('add-example').value = enriched.example || '';
          document.getElementById('add-mnemonic').value = enriched.mnemonic || '';
          showToast(`✨ AI đã điền đầy đủ thông tin cho "${rawWord}"!`);
        }
      } finally {
        btn.disabled = false;
        btn.textContent = '✨ Nhập từ tiếng Anh rồi nhấn để AI tự điền';
      }
    });

    document.getElementById('btn-save-single-word').addEventListener('click', () => {
      const word = document.getElementById('add-word').value.trim();
      const meaning = document.getElementById('add-meaning').value.trim();
      if (!word || !meaning) {
        showToast('⚠️ Vui lòng nhập Từ tiếng Anh và Nghĩa tiếng Việt!');
        return;
      }
      state.words.unshift({
        id: uid(),
        word,
        meaning,
        ipa: document.getElementById('add-ipa').value.trim(),
        pos: document.getElementById('add-pos').value.trim() || 'vocab',
        level: 'B2',
        example: document.getElementById('add-example').value.trim(),
        mnemonic: document.getElementById('add-mnemonic').value.trim(),
        deck: 'Từ tự thêm',
        status: 'new',
        reps: 0,
        interval: 0,
        nextReview: Date.now(),
        recentlyStudiedAt: Date.now(),
        lastStudyMode: 'Vừa tự thêm mới',
        lastStudyResult: 'good'
      });
      ['add-word', 'add-meaning', 'add-ipa', 'add-pos', 'add-example', 'add-mnemonic'].forEach(id => {
        document.getElementById(id).value = '';
      });
      document.getElementById('quick-add-box').classList.add('hidden');
      saveState();
      syncAllDeckDropdowns();
      renderDashboard();
      showToast(`✅ Đã thêm từ "${word}" vào kho từ vựng!`);
    });

    // Delegated clicks on Dashboard cards & AI Story words
    document.body.addEventListener('click', async e => {
      const speakBtn = e.target.closest('.js-speak-word');
      if (speakBtn) {
        speakText(speakBtn.dataset.word);
        return;
      }

      const storyWord = e.target.closest('.js-story-word');
      if (storyWord) {
        const clean = storyWord.dataset.word;
        speakText(clean);
        const match = state.words.find(w => clean.toLowerCase().startsWith(w.word.toLowerCase().slice(0, 4)));
        if (match) showToast(`🔊 ${match.word} (${match.ipa || ''}): ${match.meaning}`);
        return;
      }

      const delBtn = e.target.closest('.js-delete-word');
      if (delBtn) {
        const id = delBtn.dataset.id;
        const idx = state.words.findIndex(w => w.id === id);
        if (idx === -1) return;
        const removedWord = state.words[idx];
        state.words.splice(idx, 1);
        saveState();
        syncAllDeckDropdowns();
        renderDashboard();
        showToast(`Đã xóa "${removedWord.word}"`, {
          duration: 5200,
          actionLabel: 'Hoàn tác',
          onAction: () => {
            if (!state.words.some(w => w.id === removedWord.id)) {
              const insertAt = Math.min(idx, state.words.length);
              state.words.splice(insertAt, 0, removedWord);
              saveState();
              syncAllDeckDropdowns();
              renderDashboard();
              showToast(`Đã khôi phục "${removedWord.word}".`);
            }
          }
        });
        return;
      }

      const exploreBtn = e.target.closest('.js-explore-word-card');
      if (exploreBtn) {
        const targetWord = exploreBtn.dataset.word;
        switchTab('ai-studio');
        switchAIStudioTab('lexical');
        handleLexicalExplore(targetWord);
        return;
      }

      const mnemBtn = e.target.closest('.js-ai-mnemonic-card');
      if (mnemBtn) {
        const id = mnemBtn.dataset.id;
        const w = state.words.find(x => x.id === id);
        if (!w || mnemBtn.disabled) return;
        const prevHtml = mnemBtn.innerHTML;
        mnemBtn.disabled = true;
        mnemBtn.textContent = '⏳';
        try {
          w.mnemonic = await window.VocabAIEngine.generateMnemonic(w);
          saveState();
          renderDashboard();
          showToast(`✨ Đã tạo mẹo nhớ AI cho "${w.word}"!`);
        } catch (err) {
          showToast(`⚠️ Lỗi tạo mẹo nhớ AI: ${err.message || 'Vui lòng thử lại'}`);
        } finally {
          if (mnemBtn.isConnected) {
            mnemBtn.disabled = false;
            mnemBtn.innerHTML = prevHtml;
          }
        }
        return;
      }

      const openNbShortcut = e.target.closest('.js-open-notebook-shortcut');
      if (openNbShortcut) {
        state.nbFilter = 'question';
        state.nbSubView = 'list';
        switchTab('notebook');
        return;
      }

      const pinNbBtn = e.target.closest('.js-pin-notebook');
      if (pinNbBtn) {
        const w = state.words.find(x => x.id === pinNbBtn.dataset.id);
        if (w) {
          w.savedFromQuestion = !w.savedFromQuestion;
          if (w.savedFromQuestion) {
            w.questionSource = w.questionSource || 'Ghim từ Kho từ vựng';
            w.savedAt = Date.now();
            showToast(`🔖 Đã ghim "${w.word}" vào Sổ Tay Ôn Riêng!`);
          } else {
            showToast(`Đã bỏ ghim "${w.word}" khỏi Sổ Tay Ôn Riêng.`);
          }
          saveState();
          renderDashboard();
        }
        return;
      }

      const nbMasterBtn = e.target.closest('.js-nb-toggle-master');
      if (nbMasterBtn) {
        const w = state.words.find(x => x.id === nbMasterBtn.dataset.id);
        if (w) {
          w.notebookMastered = !w.notebookMastered;
          saveState();
          updateNotebookCountsUI();
          renderNotebookList();
        }
        return;
      }

      const nbRemoveBtn = e.target.closest('.js-nb-remove');
      if (nbRemoveBtn) {
        const w = state.words.find(x => x.id === nbRemoveBtn.dataset.id);
        if (w) {
          w.savedFromQuestion = false;
          w.recentlyStudiedAt = 0;
          saveState();
          updateNotebookCountsUI();
          renderNotebookList();
          showToast(`Đã bỏ "${w.word}" khỏi Sổ tay ôn riêng (vẫn giữ trong Kho từ vựng).`);
        }
        return;
      }

      const saveQVocabBtn = e.target.closest('.js-save-qvocab');
      if (saveQVocabBtn) {
        saveWordFromQuestionBtn(saveQVocabBtn, false);
        return;
      }

      const saveAllQVocabBtn = e.target.closest('.js-save-all-qvocab');
      if (saveAllQVocabBtn) {
        const container = saveAllQVocabBtn.closest('.q-study-notes');
        if (container) {
          let count = 0;
          container.querySelectorAll('.js-save-qvocab:not(:disabled)').forEach(b => {
            if (saveWordFromQuestionBtn(b, true)) count++;
          });
          saveAllQVocabBtn.remove();
          if (count > 0) showToast(`🔖 Đã lưu toàn bộ ${count} từ của câu này vào "Sổ Tay Ôn Riêng"!`);
        }
        return;
      }

      const jumpDrillBtn = e.target.closest('.js-jump-tense-drill');
      if (jumpDrillBtn) {
        const tenseId = jumpDrillBtn.dataset.tense;
        state.activeDrillTenseId = tenseId;
        state.tenseSubView = 'drill';
        switchTab('tenses');
        return;
      }

      const aiTenseExBtn = e.target.closest('.js-ai-tense-examples');
      if (aiTenseExBtn) {
        const tenseId = aiTenseExBtn.dataset.tense;
        const tenseObj = window.VocabTensesExam.getTenseById(tenseId);
        const targetBox = document.getElementById(`ai-tense-ex-${tenseId}`);
        aiTenseExBtn.disabled = true;
        aiTenseExBtn.textContent = '⏳ AI đang đặt câu...';
        try {
          const examples = await window.VocabAIEngine.generateTenseExamplesWithVocab(tenseObj, state.words);
          targetBox.classList.remove('hidden');
          targetBox.className = 'vocab-mnemonic';
          targetBox.innerHTML = `
            <div style="font-weight:800;color:var(--accent);margin-bottom:6px;">✨ Ví dụ AI kết hợp Kho từ vựng của bạn (${escapeHtml(tenseObj.nameVi)}):</div>
            ${examples.map(ex => `
              <div style="margin-bottom:6px;">
                <strong>${escapeHtml(ex.type)}:</strong> "${escapeHtml(ex.en)}"
                <div style="font-size:0.79rem;opacity:0.88;">→ ${escapeHtml(ex.vi)} (${escapeHtml(ex.note || '')})</div>
              </div>
            `).join('')}
          `;
        } catch (err) {
          showToast(`⚠️ Lỗi tạo ví dụ AI: ${err.message || 'Vui lòng thử lại'}`);
        } finally {
          aiTenseExBtn.disabled = false;
          aiTenseExBtn.textContent = '✨ AI Đặt Ví Dụ Mới';
        }
        return;
      }

      const examAiBtn = e.target.closest('.js-exam-ai-explain');
      if (examAiBtn && state.exam?.gradedItems) {
        const qNum = Number(examAiBtn.dataset.qnum);
        const item = state.exam.gradedItems.find(x => x.number === qNum);
        if (!item || examAiBtn.disabled) return;
        const prevText = examAiBtn.textContent;
        examAiBtn.disabled = true;
        examAiBtn.textContent = '⏳ AI đang phân tích...';
        let succeeded = false;
        try {
          const deep = await window.VocabAIEngine.explainGrammarQuestion(item.prompt, item.answer, item.userAns, item.explanation);
          const expEl = document.getElementById(`exam-exp-${qNum}`);
          if (expEl) {
            expEl.innerHTML = `🤖 <strong>Phân tích chuyên sâu từ Gia sư AI:</strong><br/>${escapeHtml(deep)}`;
          }
          succeeded = true;
        } catch (err) {
          showToast(`⚠️ Lỗi phân tích AI: ${err.message || 'Vui lòng thử lại'}`);
        } finally {
          if (succeeded) {
            examAiBtn.remove();
          } else {
            examAiBtn.disabled = false;
            examAiBtn.textContent = prevText;
          }
        }
      }
    });

    // File Upload & Drag-Drop
    const fileInput = document.getElementById('file-input');
    const dropZone = document.getElementById('drop-zone');

    fileInput.addEventListener('change', e => {
      const f = e.target.files?.[0];
      if (f) handleFileUpload(f);
      fileInput.value = '';
    });

    ['dragenter', 'dragover'].forEach(evt => {
      dropZone.addEventListener(evt, e => {
        e.preventDefault();
        dropZone.classList.add('dragover');
      });
    });
    ['dragleave', 'drop'].forEach(evt => {
      dropZone.addEventListener(evt, e => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
      });
    });
    dropZone.addEventListener('drop', e => {
      const f = e.dataTransfer?.files?.[0];
      if (f) handleFileUpload(f);
    });

    // Sample loaders & Pasted text extraction
    document.getElementById('btn-sample-article').addEventListener('click', async () => {
      try {
        document.getElementById('raw-paste-input').value = SAMPLE_ARTICLE_TEXT;
        const parsed = window.VocabFileParser.parseSmartTextOrMarkdown(SAMPLE_ARTICLE_TEXT, 'AI_Education_Article.txt');
        await processParsedResult(parsed, Number(document.getElementById('max-extract-count').value) || 10);
      } catch (err) {
        const msg = err?.message || 'Không thể xử lý bài báo mẫu.';
        setUploadBanner(`❌ Lỗi: ${msg}`, 'error');
        showToast(`❌ ${msg}`);
      }
    });

    document.getElementById('btn-sample-csv').addEventListener('click', async () => {
      try {
        const parsed = window.VocabFileParser.parseCSVOrTSV(SAMPLE_CSV_TEXT, 'IELTS_Academic_Sample.csv');
        await processParsedResult(parsed, 10);
      } catch (err) {
        const msg = err?.message || 'Không thể xử lý bảng CSV mẫu.';
        setUploadBanner(`❌ Lỗi: ${msg}`, 'error');
        showToast(`❌ ${msg}`);
      }
    });

    document.getElementById('btn-extract-pasted').addEventListener('click', async () => {
      const raw = document.getElementById('raw-paste-input').value.trim();
      if (!raw) {
        showToast('⚠️ Hãy dán văn bản tiếng Anh hoặc danh sách từ vào ô trước!');
        return;
      }
      try {
        const maxWords = Number(document.getElementById('max-extract-count').value) || 10;
        const parsed = window.VocabFileParser.parseSmartTextOrMarkdown(raw, 'Đoạn văn dán trực tiếp');
        await processParsedResult(parsed, maxWords);
      } catch (err) {
        const msg = err?.message || 'Không thể phân tích văn bản đã dán.';
        setUploadBanner(`❌ Lỗi: ${msg}`, 'error');
        showToast(`❌ ${msg}`);
      }
    });

    document.getElementById('chk-preview-all').addEventListener('change', e => {
      const checked = e.target.checked;
      document.querySelectorAll('.js-prev-chk').forEach(c => { c.checked = checked; });
    });

    document.getElementById('btn-ai-enrich-preview').addEventListener('click', async () => {
      syncPreviewFromDOM();
      const btn = document.getElementById('btn-ai-enrich-preview');
      btn.disabled = true;
      btn.textContent = '⏳ AI đang làm giàu dữ liệu...';
      try {
        const deckName = document.getElementById('preview-deck-name').value;
        const enriched = await window.VocabAIEngine.enrichWordList(state.previewItems);
        renderPreviewTable(enriched, deckName);
        showToast('✨ AI đã bổ sung đầy đủ IPA, nghĩa, ví dụ và mẹo nhớ!');
      } finally {
        btn.disabled = false;
        btn.textContent = '✨ AI Bổ Sung IPA / Nghĩa / Mẹo Nhớ';
      }
    });

    document.getElementById('btn-import-selected').addEventListener('click', importSelectedPreviewItems);

    // Flashcards
    document.getElementById('fc-deck-select').addEventListener('change', initFlashcards);
    document.getElementById('fc-due-only').addEventListener('change', initFlashcards);

    document.getElementById('flashcard-3d').addEventListener('click', e => {
      if (e.target.closest('button')) return;
      document.getElementById('flashcard-3d').classList.toggle('is-flipped');
    });
    document.getElementById('btn-fc-flip').addEventListener('click', () => {
      document.getElementById('flashcard-3d').classList.toggle('is-flipped');
    });
    document.getElementById('btn-fc-prev').addEventListener('click', () => {
      state.fcIndex--;
      renderCurrentFlashcard();
    });
    document.getElementById('btn-fc-next').addEventListener('click', () => {
      state.fcIndex++;
      renderCurrentFlashcard();
    });
    document.getElementById('fc-speak-btn').addEventListener('click', e => {
      e.stopPropagation();
      const item = state.fcQueue[state.fcIndex];
      if (item) speakText(item.word);
    });


    document.querySelectorAll('.srs-btn').forEach(btn => {
      btn.addEventListener('click', () => gradeCurrentFlashcard(Number(btn.dataset.grade)));
    });

    document.addEventListener('keydown', e => {
      const fcActive = document.getElementById('panel-flashcards').classList.contains('active');
      if (!fcActive || ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        document.getElementById('flashcard-3d').classList.toggle('is-flipped');
      } else if (e.code === 'ArrowRight') {
        state.fcIndex++;
        renderCurrentFlashcard();
      } else if (e.code === 'ArrowLeft') {
        state.fcIndex--;
        renderCurrentFlashcard();
      }
    });

    // Quiz
    document.getElementById('btn-start-quiz').addEventListener('click', initQuiz);
    document.getElementById('quiz-deck-select').addEventListener('change', initQuiz);
    document.getElementById('quiz-mode-select').addEventListener('change', initQuiz);
    document.getElementById('quiz-options-grid').addEventListener('click', e => {
      const btn = e.target.closest('.quiz-option-btn');
      if (btn && !btn.disabled) handleQuizOptionClick(btn);
    });
    document.getElementById('btn-quiz-next').addEventListener('click', () => {
      state.quizIndex++;
      renderQuizQuestion();
    });
    document.getElementById('btn-quiz-restart').addEventListener('click', initQuiz);
    document.getElementById('btn-quiz-sound-toggle')?.addEventListener('click', () => {
      setSoundEnabled(!isSoundEnabled(), true);
    });
    document.getElementById('btn-quiz-speak')?.addEventListener('click', () => {
      const q = state.quizQuestions[state.quizIndex];
      if (!q?.wordObj?.word) return;
      if (!isSoundEnabled()) {
        showToast('🔇 Loa đang tắt — nhấn biểu tượng loa để bật âm thanh.', { duration: 2000 });
        return;
      }
      speakText(q.wordObj.word);
    });

    // Dictation
    document.getElementById('dict-deck-select').addEventListener('change', initDictation);
    document.getElementById('btn-dict-play').addEventListener('click', () => {
      const item = state.dictQueue[state.dictIndex];
      if (item) speakText(item.word, 0.95);
    });
    document.getElementById('btn-dict-slow').addEventListener('click', () => {
      const item = state.dictQueue[state.dictIndex];
      if (item) speakText(item.word, 0.65);
    });
    document.getElementById('btn-dict-check').addEventListener('click', checkDictationAnswer);
    document.getElementById('dict-input').addEventListener('keydown', e => {
      if (e.key === 'Enter') checkDictationAnswer();
    });
    document.getElementById('btn-dict-hint').addEventListener('click', () => {
      const item = state.dictQueue[state.dictIndex];
      if (!item) return;
      state.dictRevealedCount = Math.min(item.word.length, state.dictRevealedCount + 1);
      document.getElementById('dict-masked-hint').textContent = buildMask(item.word, state.dictRevealedCount);
    });
    document.getElementById('btn-dict-next').addEventListener('click', () => {
      state.dictIndex++;
      renderDictationItem();
    });

    // Tenses Theory & Per-Tense Separate Drill Events
    document.getElementById('btn-tense-view-theory').addEventListener('click', () => switchTenseSubView('theory'));
    document.getElementById('btn-tense-view-drill').addEventListener('click', () => switchTenseSubView('drill'));
    document.getElementById('tense-group-filter').addEventListener('change', renderTensesTheoryGrid);

    document.getElementById('drill-tense-pills').addEventListener('click', e => {
      const pill = e.target.closest('[data-drill-tense]');
      if (pill) startPerTenseDrill(pill.dataset.drillTense);
    });
    document.getElementById('drill-type-filter').addEventListener('change', () => {
      startPerTenseDrill(state.activeDrillTenseId);
    });
    document.getElementById('btn-toggle-drill-formula').addEventListener('click', () => {
      document.getElementById('drill-formula-cheat').classList.toggle('hidden');
    });
    document.getElementById('chk-drill-show-trans').addEventListener('change', e => {
      const fbVisible = !document.getElementById('drill-feedback-box').classList.contains('hidden');
      if (!fbVisible) {
        document.getElementById('drill-study-notes-box').classList.toggle('hidden', !e.target.checked);
      }
    });

    document.getElementById('drill-mcq-area').addEventListener('click', e => {
      const btn = e.target.closest('.js-drill-mcq-opt');
      if (!btn || btn.disabled) return;
      const q = state.drillQueue[state.drillIndex];
      if (!q) return;
      const chosen = btn.dataset.opt;
      const isCorrect = chosen === q.answer;
      document.querySelectorAll('.js-drill-mcq-opt').forEach(b => {
        b.disabled = true;
        if (b.dataset.opt === q.answer) b.classList.add('correct');
      });
      if (!isCorrect) btn.classList.add('wrong');
      showDrillFeedback(q, isCorrect, chosen);
    });

    const checkDrillFill = () => {
      const q = state.drillQueue[state.drillIndex];
      if (!q || q.type !== 'fill') return;
      const inp = document.getElementById('drill-fill-input');
      if (inp.disabled) return;
      const typed = inp.value.trim();
      if (!typed) {
        showToast('⚠️ Hãy nhập dạng chia của động từ trước khi kiểm tra!');
        return;
      }
      inp.disabled = true;
      document.getElementById('btn-drill-check-fill').disabled = true;
      const isCorrect = window.VocabTensesExam.checkVerbFillAnswer(typed, q.accepted, q.answer);
      showDrillFeedback(q, isCorrect, typed);
    };
    document.getElementById('btn-drill-check-fill').addEventListener('click', checkDrillFill);
    document.getElementById('drill-fill-input').addEventListener('keydown', e => {
      if (e.key === 'Enter') checkDrillFill();
    });

    document.getElementById('btn-drill-ai-deep').addEventListener('click', async () => {
      const q = state.drillQueue[state.drillIndex];
      if (!q) return;
      const btn = document.getElementById('btn-drill-ai-deep');
      if (btn.disabled) return;
      btn.disabled = true;
      btn.textContent = '⏳ Gia sư AI đang phân tích...';
      try {
        const deep = await window.VocabAIEngine.explainGrammarQuestion(q.prompt, q.answer, state.lastDrillUserAns, q.explanation);
        const fb = document.getElementById('drill-feedback-box');
        fb.innerHTML += `<div style="margin-top:8px;padding-top:8px;border-top:1px dashed currentColor;font-size:0.86rem;">🤖 <strong>AI Giải thích sâu:</strong> ${escapeHtml(deep)}</div>`;
        btn.classList.add('hidden');
      } catch (err) {
        showToast(`⚠️ Lỗi phân tích AI: ${err.message || 'Vui lòng thử lại'}`);
      } finally {
        btn.disabled = false;
        btn.textContent = '🤖 Hỏi Gia Sư AI Giải Thích Sâu Hơn';
      }
    });

    document.getElementById('btn-drill-next').addEventListener('click', () => {
      state.drillIndex++;
      renderCurrentDrillQuestion();
    });
    document.getElementById('btn-drill-retry').addEventListener('click', () => {
      startPerTenseDrill(state.activeDrillTenseId);
    });
    document.getElementById('btn-drill-next-tense').addEventListener('click', () => {
      const tenses = window.VocabTensesExam.CORE_TENSES;
      const curIdx = tenses.findIndex(t => t.id === state.activeDrillTenseId);
      const nextTense = tenses[(curIdx + 1) % tenses.length];
      startPerTenseDrill(nextTense.id);
    });

    // Realistic 5-Part Timed Mock Exam Events
    document.getElementById('btn-start-real-exam').addEventListener('click', startRealMockExam);
    document.getElementById('btn-retake-new-exam').addEventListener('click', startRealMockExam);
    document.getElementById('btn-back-exam-lobby').addEventListener('click', () => {
      stopExamTimer();
      document.getElementById('exam-result-box').classList.add('hidden');
      document.getElementById('exam-room-box').classList.add('hidden');
      document.getElementById('exam-lobby-box').classList.remove('hidden');
    });

    document.getElementById('exam-mcq-choices').addEventListener('click', e => {
      const btn = e.target.closest('[data-exam-opt]');
      if (!btn || !state.exam || state.exam.submitted) return;
      const q = state.exam.paper.questions[state.exam.currentIndex];
      state.exam.answers[q.number] = btn.dataset.examOpt;
      renderExamQuestion();
      renderExamPalette();
    });

    document.getElementById('exam-fill-input').addEventListener('input', e => {
      if (!state.exam || state.exam.submitted) return;
      const q = state.exam.paper.questions[state.exam.currentIndex];
      state.exam.answers[q.number] = e.target.value;
      renderExamPalette();
    });

    document.getElementById('btn-exam-flag').addEventListener('click', () => {
      if (!state.exam || state.exam.submitted) return;
      const q = state.exam.paper.questions[state.exam.currentIndex];
      if (state.exam.flagged.has(q.number)) state.exam.flagged.delete(q.number);
      else state.exam.flagged.add(q.number);
      renderExamQuestion();
      renderExamPalette();
    });

    document.getElementById('btn-exam-toggle-helper').addEventListener('click', () => {
      if (!state.exam || state.exam.submitted) return;
      state.exam.showLiveHelper = !state.exam.showLiveHelper;
      renderExamQuestion();
    });

    document.getElementById('btn-exam-prev').addEventListener('click', () => {
      if (!state.exam || state.exam.currentIndex <= 0) return;
      state.exam.currentIndex--;
      renderExamQuestion();
      renderExamPalette();
    });
    document.getElementById('btn-exam-next').addEventListener('click', () => {
      if (!state.exam || state.exam.currentIndex >= state.exam.paper.questions.length - 1) return;
      state.exam.currentIndex++;
      renderExamQuestion();
      renderExamPalette();
    });

    document.getElementById('exam-palette-grid').addEventListener('click', e => {
      const btn = e.target.closest('[data-exam-jump]');
      if (!btn || !state.exam) return;
      state.exam.currentIndex = Number(btn.dataset.examJump);
      renderExamQuestion();
      renderExamPalette();
    });

    document.getElementById('btn-submit-exam').addEventListener('click', submitMockExam);
    document.getElementById('exam-review-filter').addEventListener('change', renderExamReviewList);

    // Dedicated Notebook & Separate Practice Events
    document.getElementById('btn-nb-view-list').addEventListener('click', () => switchNotebookSubView('list'));
    document.getElementById('btn-nb-view-practice').addEventListener('click', () => switchNotebookSubView('practice'));
    document.getElementById('btn-nb-quick-practice-cta').addEventListener('click', () => switchNotebookSubView('practice'));

    document.getElementById('nb-filter-bar').addEventListener('click', e => {
      const btn = e.target.closest('[data-nb-filter]');
      if (!btn) return;
      state.nbFilter = btn.dataset.nbFilter;
      updateNotebookCountsUI();
      if (state.nbSubView === 'list') renderNotebookList();
      else initNotebookPractice();
    });

    document.getElementById('btn-nb-quick-add').addEventListener('click', async () => {
      const inp = document.getElementById('nb-quick-word-input');
      const raw = inp.value.trim();
      if (!raw) {
        showToast('⚠️ Hãy gõ 1 từ tiếng Anh muốn lưu vào Sổ tay!');
        return;
      }
      const btn = document.getElementById('btn-nb-quick-add');
      btn.disabled = true;
      btn.textContent = '⏳ AI đang tra & lưu...';
      try {
        const [enriched] = await window.VocabAIEngine.enrichWordList([{ word: raw }]);
        const existing = state.words.find(w => w.word.toLowerCase() === raw.toLowerCase());
        if (existing) {
          existing.savedFromQuestion = true;
          existing.questionSource = 'Ghi nhanh vào Sổ tay';
          existing.savedAt = Date.now();
          existing.notebookMastered = false;
        } else if (enriched) {
          state.words.unshift({
            id: uid(),
            word: enriched.word || raw,
            ipa: enriched.ipa || '',
            pos: enriched.pos || 'vocab',
            level: enriched.level || 'B2',
            meaning: enriched.meaning || raw,
            example: enriched.example || '',
            mnemonic: enriched.mnemonic || '',
            deck: 'Sổ tay ôn riêng',
            status: 'new',
            reps: 0,
            interval: 0,
            nextReview: Date.now(),
            savedFromQuestion: true,
            questionSource: 'Ghi nhanh vào Sổ tay',
            savedAt: Date.now(),
            notebookMastered: false
          });
        }
        inp.value = '';
        saveState();
        syncAllDeckDropdowns();
        updateNotebookCountsUI();
        renderNotebookList();
        showToast(`🔖 Đã thêm "${raw}" vào Sổ Tay Ôn Riêng!`);
      } finally {
        btn.disabled = false;
        btn.textContent = '✨ AI Điền & Ghim Vào Sổ Tay';
      }
    });

    document.querySelectorAll('[data-nb-pmode]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.nbPracticeMode = btn.dataset.nbPmode;
        initNotebookPractice();
      });
    });

    document.getElementById('nb-flip-card').addEventListener('click', e => {
      if (e.target.closest('button')) return;
      state.nbCardFlipped = !state.nbCardFlipped;
      renderNotebookFlipCard();
    });
    document.getElementById('btn-nb-card-prev').addEventListener('click', () => {
      state.nbIndex--;
      state.nbCardFlipped = false;
      renderNotebookFlipCard();
    });
    document.getElementById('btn-nb-card-next').addEventListener('click', () => {
      state.nbIndex++;
      state.nbCardFlipped = false;
      renderNotebookFlipCard();
    });
    document.getElementById('btn-nb-card-again').addEventListener('click', () => {
      const w = state.nbQueue[state.nbIndex];
      if (w) {
        w.notebookMastered = false;
        w.lastStudyResult = 'need_review';
        saveState();
        updateNotebookCountsUI();
      }
      state.nbIndex++;
      state.nbCardFlipped = false;
      renderNotebookFlipCard();
    });
    document.getElementById('btn-nb-card-master').addEventListener('click', () => {
      const w = state.nbQueue[state.nbIndex];
      if (w) {
        w.notebookMastered = true;
        saveState();
        updateNotebookCountsUI();
        showToast(`✅ Đã đánh dấu thuộc lòng từ "${w.word}"!`);
      }
      state.nbIndex++;
      state.nbCardFlipped = false;
      renderNotebookFlipCard();
    });

    document.getElementById('nb-quiz-options').addEventListener('click', e => {
      const btn = e.target.closest('.js-nb-quiz-opt');
      if (!btn || btn.disabled) return;
      const q = state.nbQuizList[state.nbQuizIndex];
      if (!q) return;
      const chosen = btn.dataset.opt;
      const isCorrect = chosen === q.correct;
      document.querySelectorAll('.js-nb-quiz-opt').forEach(b => {
        b.disabled = true;
        if (b.dataset.opt === q.correct) b.classList.add('correct');
      });
      const fb = document.getElementById('nb-quiz-feedback');
      fb.classList.remove('hidden');
      const nbIpa = q.wordObj.ipa ? ` (${q.wordObj.ipa})` : '';
      if (isCorrect) {
        state.nbQuizScore++;
        q.wordObj.notebookMastered = true;
        if (state.meta.quizSound !== false) speakText(q.wordObj.word);
        fb.className = 'status-banner success';
        fb.textContent = `✅ Chính xác! "${q.wordObj.word}"${nbIpa} = ${q.wordObj.meaning}`;
      } else {
        btn.classList.add('wrong');
        q.wordObj.notebookMastered = false;
        q.wordObj.lastStudyResult = 'need_review';
        if (state.meta.quizSound !== false) speakText(q.wordObj.word);
        fb.className = 'status-banner info';
        fb.textContent = `❌ Đáp án đúng là "${q.correct}" — Câu gốc: "${q.wordObj.example || q.wordObj.meaning}"`;
      }
      saveState();
      updateNotebookCountsUI();
      document.getElementById('nb-quiz-counter').textContent =
        `Câu ${state.nbQuizIndex + 1} / ${state.nbQuizList.length} • Đúng: ${state.nbQuizScore}`;
      document.getElementById('btn-nb-quiz-next').classList.remove('hidden');
    });

    document.getElementById('btn-nb-quiz-next').addEventListener('click', () => {
      state.nbQuizIndex = (state.nbQuizIndex + 1) % Math.max(1, state.nbQuizList.length);
      renderNotebookQuizItem();
    });

    document.getElementById('btn-nb-cloze-speak').addEventListener('click', () => {
      const w = state.nbQueue[state.nbIndex];
      if (w) speakText(w.word);
    });
    document.getElementById('btn-nb-cloze-hint').addEventListener('click', () => {
      const w = state.nbQueue[state.nbIndex];
      if (!w) return;
      state.nbClozeReveal = Math.min(w.word.length, state.nbClozeReveal + 1);
      document.getElementById('nb-cloze-mask').textContent = buildMask(w.word, state.nbClozeReveal);
    });
    document.getElementById('btn-nb-cloze-check').addEventListener('click', checkNotebookCloze);
    document.getElementById('nb-cloze-input').addEventListener('keydown', e => {
      if (e.key === 'Enter') checkNotebookCloze();
    });
    document.getElementById('btn-nb-cloze-next').addEventListener('click', () => {
      state.nbIndex = (state.nbIndex + 1) % Math.max(1, state.nbQueue.length);
      renderNotebookCloze();
    });

    // AI Studio
    document.getElementById('story-word-chips').addEventListener('click', e => {
      const chip = e.target.closest('.word-chip');
      if (!chip) return;
      const id = chip.dataset.id;
      if (state.storySelectedIds.has(id)) state.storySelectedIds.delete(id);
      else state.storySelectedIds.add(id);
      chip.classList.toggle('selected', state.storySelectedIds.has(id));
    });
    document.querySelectorAll('[data-studio-tab]').forEach(btn => {
      btn.addEventListener('click', () => switchAIStudioTab(btn.dataset.studioTab));
    });
    document.getElementById('btn-studio-open-config')?.addEventListener('click', openAISettingsModal);
    document.getElementById('story-deck-filter')?.addEventListener('change', () => {
      state.storySelectedIds.clear();
      renderStoryWordChips(true);
    });
    document.getElementById('btn-story-random')?.addEventListener('click', () => {
      const pool = getWordsByDeck(document.getElementById('story-deck-filter')?.value || 'all');
      state.storySelectedIds = new Set(shuffleArray(pool).slice(0, 5).map(w => w.id));
      renderStoryWordChips(false);
    });
    document.getElementById('btn-story-due')?.addEventListener('click', () => {
      const pool = getWordsByDeck(document.getElementById('story-deck-filter')?.value || 'all').filter(isWordDue);
      const srcPool = pool.length > 0 ? pool : state.words;
      state.storySelectedIds = new Set(shuffleArray(srcPool).slice(0, 5).map(w => w.id));
      renderStoryWordChips(false);
    });
    document.getElementById('btn-story-clear')?.addEventListener('click', () => {
      state.storySelectedIds.clear();
      renderStoryWordChips(false);
    });
    document.getElementById('btn-generate-story').addEventListener('click', handleGenerateStory);

    document.getElementById('tutor-deck-filter')?.addEventListener('change', renderTutorWordOptions);
    document.getElementById('tutor-word-select').addEventListener('change', updateTutorWordInfo);
    document.getElementById('btn-tutor-prompt-idea')?.addEventListener('click', () => {
      const id = document.getElementById('tutor-word-select').value;
      const w = state.words.find(x => x.id === id) || state.words[0];
      const box = document.getElementById('tutor-prompt-box');
      if (!w || !box) return;
      const idea = window.VocabAIEngine.generateWritingPromptIdea(w);
      box.classList.remove('hidden');
      box.innerHTML = `<strong>Thử thách:</strong> ${escapeHtml(idea.situation)}<div class="mt-xs"><em>Mẫu mở đầu:</em> ${escapeHtml(idea.starters[0])}</div>`;
    });
    document.getElementById('btn-evaluate-sentence').addEventListener('click', handleEvaluateSentence);

    // Roleplay Events
    document.getElementById('btn-rp-new-session')?.addEventListener('click', startNewRoleplaySession);
    document.getElementById('rp-scenario-select')?.addEventListener('change', startNewRoleplaySession);
    document.getElementById('rp-deck-select')?.addEventListener('change', startNewRoleplaySession);
    document.getElementById('btn-rp-send')?.addEventListener('click', handleRoleplaySend);
    document.getElementById('rp-user-input')?.addEventListener('keydown', e => {
      if (e.key === 'Enter') handleRoleplaySend();
    });
    document.getElementById('btn-rp-hint')?.addEventListener('click', () => {
      const box = document.getElementById('rp-hint-box');
      if (!box) return;
      const show = box.classList.contains('hidden');
      box.classList.toggle('hidden', !show);
      if (show) box.textContent = `Gợi ý: ${box.dataset.hint || 'Hãy trả lời ngắn gọn bằng 1–2 câu tiếng Anh tự nhiên.'}`;
    });
    document.getElementById('btn-rp-mic')?.addEventListener('click', () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      const micBtn = document.getElementById('btn-rp-mic');
      if (!SR) {
        showToast('Trình duyệt hiện tại chưa hỗ trợ nhập giọng nói (SpeechRecognition).');
        return;
      }
      if (rpRecognition) {
        try { rpRecognition.stop(); } catch (_) {}
        rpRecognition = null;
        micBtn?.classList.remove('recording');
        return;
      }
      const rec = new SR();
      rpRecognition = rec;
      rec.lang = 'en-US';
      rec.interimResults = false;
      micBtn?.classList.add('recording');
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript || '';
        const inp = document.getElementById('rp-user-input');
        if (inp && transcript) inp.value = transcript;
      };
      rec.onerror = () => showToast('Không thu được giọng nói. Hãy kiểm tra quyền micro.');
      rec.onend = () => {
        rpRecognition = null;
        micBtn?.classList.remove('recording');
      };
      rec.start();
    });

    // Lexical 360° & AI Workout Events
    document.getElementById('btn-lex-analyze')?.addEventListener('click', () => handleLexicalExplore());
    document.getElementById('lex-search-input')?.addEventListener('keydown', e => {
      if (e.key === 'Enter') handleLexicalExplore();
    });
    document.getElementById('btn-lex-random')?.addEventListener('click', () => {
      if (state.words.length === 0) return;
      const w = state.words[Math.floor(Math.random() * state.words.length)];
      handleLexicalExplore(w.word);
    });
    document.getElementById('lex-output-box')?.addEventListener('click', e => {
      const jump = e.target.closest('.js-lex-jump');
      if (jump) handleLexicalExplore(jump.dataset.word);
    });
    document.getElementById('btn-gen-ai-workout')?.addEventListener('click', handleGenerateWorkout);
    document.getElementById('coach-workout-box')?.addEventListener('click', e => {
      const opt = e.target.closest('.js-wq-opt');
      if (opt) {
        const idx = Number(opt.dataset.wqIdx);
        const val = opt.dataset.val;
        const card = opt.closest('.workout-q-card');
        const q = coachWorkoutItems[idx];
        opt.classList.add(val === q.answer ? 'correct' : 'wrong');
        card?.querySelectorAll('.js-wq-opt').forEach(b => {
          b.disabled = true;
          if (b.dataset.val === q.answer) b.classList.add('correct');
        });
        gradeWorkoutQuestion(idx, val);
        return;
      }
      const chk = e.target.closest('.js-wq-check');
      if (chk) {
        const idx = Number(chk.dataset.wqIdx);
        const inp = chk.parentElement.querySelector('.js-wq-input');
        chk.disabled = true;
        gradeWorkoutQuestion(idx, inp?.value || '');
      }
    });

    // ================= AUTH & CLOUD DATABASE MODAL =================
    let authFormMode = 'login'; // 'login' | 'register'

    function switchAuthModalTab(tab) {
      const isAcc = tab === 'account';
      document.getElementById('btn-auth-tab-account').classList.toggle('active', isAcc);
      document.getElementById('btn-auth-tab-config').classList.toggle('active', !isAcc);
      document.getElementById('auth-panel-account').classList.toggle('hidden', !isAcc);
      document.getElementById('auth-panel-config').classList.toggle('hidden', isAcc);
      document.getElementById('auth-feedback-banner').classList.add('hidden');
      document.getElementById('cloud-config-feedback').classList.add('hidden');
    }

    function switchAuthFormMode(mode) {
      authFormMode = mode;
      const isReg = mode === 'register';
      document.getElementById('btn-auth-mode-login').classList.toggle('active', !isReg);
      document.getElementById('btn-auth-mode-register').classList.toggle('active', isReg);
      document.getElementById('auth-name-group').classList.toggle('hidden', !isReg);
      document.getElementById('btn-auth-submit').textContent = isReg
        ? '✨ Tạo Tài Khoản & Lưu Dữ Liệu'
        : '🔐 Đăng Nhập & Tải Dữ Liệu';
      document.getElementById('auth-feedback-banner').classList.add('hidden');
    }

    function syncCloudConfigFormUI() {
      if (!window.VocabCloudSync) return;
      const cfg = window.VocabCloudSync.getCloudConfig();
      const sel = document.getElementById('cloud-backend-select');
      sel.value = cfg.backend || 'local-vault';
      if (cfg.firebaseConfig) {
        document.getElementById('cloud-firebase-input').value = JSON.stringify(cfg.firebaseConfig, null, 2);
      }
      document.getElementById('cloud-supabase-url').value = cfg.supabaseUrl || '';
      document.getElementById('cloud-supabase-key').value = cfg.supabaseKey || '';
      toggleCloudBackendPanels(sel.value);
    }

    function toggleCloudBackendPanels(backend) {
      document.getElementById('cloud-firebase-panel').classList.toggle('hidden', backend !== 'firebase');
      document.getElementById('cloud-supabase-panel').classList.toggle('hidden', backend !== 'supabase');
      document.getElementById('cloud-local-panel').classList.toggle('hidden', backend !== 'local-vault');
    }

    function refreshAuthUI({ user, sync, config }) {
      const authBtn = document.getElementById('btn-open-auth-modal');
      const syncPill = document.getElementById('cloud-sync-pill');
      const backendBadge = document.getElementById('auth-active-backend-badge');

      const backendNames = {
        firebase: '🔥 Chế độ: Google Firebase (Auth + Firestore)',
        supabase: '⚡ Chế độ: Supabase (Auth + Postgres)',
        'local-vault': '💻 Chế độ: Tài khoản Đa người dùng Cục bộ'
      };
      if (backendBadge) {
        backendBadge.textContent = backendNames[config?.backend || 'local-vault'] || backendNames['local-vault'];
      }

      if (user) {
        authBtn.innerHTML = `<span class="auth-dot-online" aria-hidden="true"></span><span>${escapeHtml(user.displayName || user.email)}</span>`;
        authBtn.className = 'btn btn-soft rail-btn';
        syncPill.classList.remove('hidden');
        syncPill.textContent = sync?.text || 'Đã đồng bộ';
        syncPill.className = `cloud-sync-pill ${sync?.state === 'syncing' ? 'syncing' : sync?.state === 'error' ? 'error' : ''}`;

        document.getElementById('auth-logged-out-view').classList.add('hidden');
        document.getElementById('auth-logged-in-view').classList.remove('hidden');
        document.getElementById('auth-user-avatar').textContent = (user.displayName || user.email || 'U').charAt(0).toUpperCase();
        document.getElementById('auth-user-name').textContent = user.displayName || 'Học viên';
        document.getElementById('auth-user-email').textContent = user.email;
        document.getElementById('auth-user-sync-detail').textContent =
          `${sync?.text || 'Đã đồng bộ'} • Đang lưu ${state.words.length} từ vựng`;
      } else {
        authBtn.innerHTML = `${UI_ICONS.user}<span>Đăng nhập / Cloud</span>`;
        authBtn.className = 'btn btn-primary rail-btn';
        syncPill.classList.add('hidden');
        document.getElementById('auth-logged-out-view').classList.remove('hidden');
        document.getElementById('auth-logged-in-view').classList.add('hidden');
      }
    }

    document.getElementById('btn-open-auth-modal').addEventListener('click', () => {
      syncCloudConfigFormUI();
      switchAuthModalTab('account');
      document.getElementById('auth-cloud-modal').classList.add('open');
    });
    document.getElementById('btn-close-auth-modal').addEventListener('click', () => {
      document.getElementById('auth-cloud-modal').classList.remove('open');
    });
    document.getElementById('btn-auth-tab-account').addEventListener('click', () => switchAuthModalTab('account'));
    document.getElementById('btn-auth-tab-config').addEventListener('click', () => switchAuthModalTab('config'));
    document.getElementById('btn-jump-cloud-setup').addEventListener('click', () => switchAuthModalTab('config'));
    document.getElementById('btn-auth-mode-login').addEventListener('click', () => switchAuthFormMode('login'));
    document.getElementById('btn-auth-mode-register').addEventListener('click', () => switchAuthFormMode('register'));

    document.getElementById('cloud-backend-select').addEventListener('change', e => {
      toggleCloudBackendPanels(e.target.value);
    });

    document.getElementById('btn-copy-firestore-rules').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(window.VocabCloudSync.FIRESTORE_RULES_SNIPPET);
        showToast('📋 Đã copy quy tắc bảo mật firestore.rules vào bộ nhớ tạm!');
      } catch (_) {
        showToast('💡 Bạn có thể mở trực tiếp tệp firestore.rules trong thư mục dự án để copy.');
      }
    });

    document.getElementById('btn-copy-supabase-sql').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(window.VocabCloudSync.SUPABASE_SETUP_SQL);
        showToast('📋 Đã copy lệnh SQL khởi tạo bảng Supabase vào bộ nhớ tạm!');
      } catch (_) {
        showToast('⚠️ Trình duyệt chặn tự động copy — vui lòng cấp quyền Clipboard.');
      }
    });

    document.getElementById('btn-save-cloud-config').addEventListener('click', async () => {
      const backend = document.getElementById('cloud-backend-select').value;
      const fbBanner = document.getElementById('cloud-config-feedback');
      fbBanner.classList.remove('hidden');

      try {
        if (backend === 'firebase') {
          const raw = document.getElementById('cloud-firebase-input').value;
          const parsedFb = window.VocabCloudSync.parseFirebaseConfigInput(raw);
          window.VocabCloudSync.saveCloudConfig({ backend: 'firebase', firebaseConfig: parsedFb });
        } else if (backend === 'supabase') {
          const url = document.getElementById('cloud-supabase-url').value.trim();
          const key = document.getElementById('cloud-supabase-key').value.trim();
          if (!url || !key) throw new Error('Vui lòng nhập đầy đủ Supabase Project URL và Publishable/Anon Key.');
          window.VocabCloudSync.saveCloudConfig({ backend: 'supabase', supabaseUrl: url, supabaseKey: key });
        } else {
          window.VocabCloudSync.saveCloudConfig({ backend: 'local-vault' });
        }

        await window.VocabCloudSync.init();
        fbBanner.className = 'status-banner success';
        fbBanner.textContent = '✅ Đã lưu cấu hình Database thành công! Chuyển sang tab Đăng nhập...';
        showToast('☁️ Đã kích hoạt cấu hình Xác thực & Database!');
        setTimeout(() => switchAuthModalTab('account'), 650);
      } catch (err) {
        fbBanner.className = 'status-banner info';
        fbBanner.textContent = `⚠️ ${err.message}`;
      }
    });

    document.getElementById('btn-auth-submit').addEventListener('click', async () => {
      const email = document.getElementById('auth-email-input').value.trim();
      const password = document.getElementById('auth-password-input').value;
      const displayName = document.getElementById('auth-name-input').value.trim();
      const banner = document.getElementById('auth-feedback-banner');
      const submitBtn = document.getElementById('btn-auth-submit');

      submitBtn.disabled = true;
      banner.classList.add('hidden');
      try {
        if (authFormMode === 'register') {
          const u = await window.VocabCloudSync.registerWithEmail({ email, password, displayName });
          showToast(`🎉 Chào mừng ${u.displayName}! Tài khoản và dữ liệu của bạn đã được lưu.`);
        } else {
          const u = await window.VocabCloudSync.loginWithEmail({ email, password });
          showToast(`👋 Chào mừng trở lại, ${u?.displayName || email}!`);
        }
        document.getElementById('auth-password-input').value = '';
      } catch (err) {
        banner.className = 'status-banner info';
        banner.textContent = `⚠️ ${err.message}`;
        banner.classList.remove('hidden');
      } finally {
        submitBtn.disabled = false;
      }
    });

    document.getElementById('btn-auth-google').addEventListener('click', async () => {
      const banner = document.getElementById('auth-feedback-banner');
      banner.classList.add('hidden');
      try {
        await window.VocabCloudSync.loginWithGoogle();
        showToast('🎉 Đăng nhập bằng tài khoản Google thành công!');
      } catch (err) {
        banner.className = 'status-banner info';
        banner.textContent = `💡 ${err.message}`;
        banner.classList.remove('hidden');
      }
    });

    document.getElementById('btn-cloud-sync-now').addEventListener('click', async () => {
      await window.VocabCloudSync.syncNow();
      showToast('☁️ Đã đồng bộ toàn bộ dữ liệu học tập mới nhất!');
    });

    document.getElementById('btn-auth-logout').addEventListener('click', async () => {
      await window.VocabCloudSync.logout();
      showToast('🚪 Đã đăng xuất tài khoản.');
    });

    if (window.VocabCloudSync) {
      window.VocabCloudSync.onStatusChange(refreshAuthUI);
    }

    // AI Settings Modal
    document.getElementById('btn-open-ai-settings').addEventListener('click', openAISettingsModal);
    document.getElementById('btn-close-ai-modal').addEventListener('click', () => {
      document.getElementById('ai-settings-modal').classList.remove('open');
    });
    document.getElementById('ai-provider-select').addEventListener('change', toggleAIProviderFields);
    document.getElementById('ai-preset-pills')?.addEventListener('click', e => {
      const pill = e.target.closest('.ai-preset-pill');
      if (!pill) return;
      const preset = window.VocabAIEngine.PROVIDER_PRESETS?.[pill.dataset.preset];
      if (!preset) return;
      document.getElementById('ai-provider-select').value = preset.provider;
      document.getElementById('ai-model-input').value = preset.model;
      if (preset.baseUrl) document.getElementById('ai-baseurl-input').value = preset.baseUrl;
      document.querySelectorAll('.ai-preset-pill').forEach(p => p.classList.toggle('active', p === pill));
      toggleAIProviderFields();
    });

    document.getElementById('btn-test-ai').addEventListener('click', async () => {
      const resEl = document.getElementById('ai-test-result');
      resEl.className = 'status-banner info';
      resEl.textContent = '⏳ Đang kiểm tra kết nối AI...';
      resEl.classList.remove('hidden');
      const result = await window.VocabAIEngine.testConnection(readModalAISettings());
      resEl.className = `status-banner ${result.ok ? 'success' : 'info'}`;
      resEl.textContent = result.message;
      updateHeaderStats();
    });

    document.getElementById('btn-save-ai').addEventListener('click', () => {
      window.VocabAIEngine.saveSettings(readModalAISettings());
      updateHeaderStats();
      document.getElementById('ai-settings-modal').classList.remove('open');
      const studioPill = document.getElementById('studio-engine-pill');
      if (studioPill) studioPill.textContent = window.VocabAIEngine.getActiveModeLabel();
      showToast(`Đã lưu cấu hình: ${window.VocabAIEngine.getActiveModeLabel()}`);
    });
  }

  // Bootstrap application
  function init() {
    loadState();
    applyTheme(state.meta.theme || 'dark');
    updateQuizSoundButton();
    syncAllDeckDropdowns();
    bindEvents();
    renderDashboard();

    if (window.VocabCloudSync) {
      window.VocabCloudSync.init({
        getLocalPayload: () => ({
          words: state.words,
          meta: state.meta
        }),
        applyMergedPayload: merged => {
          if (merged && Array.isArray(merged.words) && merged.words.length > 0) {
            state.words = merged.words;
          }
          if (merged && merged.meta) {
            state.meta = { ...state.meta, ...merged.meta };
            const mergedSound = typeof merged.meta.soundEnabled === 'boolean'
              ? merged.meta.soundEnabled
              : (typeof merged.meta.quizSound === 'boolean' ? merged.meta.quizSound : true);
            state.meta.soundEnabled = mergedSound;
            state.meta.quizSound = mergedSound;
            const mergedTheme = state.meta.theme || 'dark';
            document.documentElement.setAttribute('data-theme', mergedTheme);
            updateThemeToggleButton(mergedTheme);
            updateQuizSoundButton();
          }
          localStorage.setItem(STORAGE_WORDS_KEY, JSON.stringify(state.words));
          localStorage.setItem(STORAGE_META_KEY, JSON.stringify(state.meta));
          updateHeaderStats();
          syncAllDeckDropdowns();
          renderDashboard();
          if (document.getElementById('panel-notebook')?.classList.contains('active')) {
            initNotebookTab();
          }
        },
        resetToCleanGuest: () => {
          const curTheme = state.meta.theme || 'dark';
          const curSound = isSoundEnabled();
          state.words = STARTER_WORDS.map(w => ({ ...w }));
          state.meta = { streak: 1, lastStudyDate: getLocalDateString(), theme: curTheme, soundEnabled: curSound, quizSound: curSound };
          localStorage.setItem(STORAGE_WORDS_KEY, JSON.stringify(state.words));
          localStorage.setItem(STORAGE_META_KEY, JSON.stringify(state.meta));
          updateQuizSoundButton();
          updateHeaderStats();
          syncAllDeckDropdowns();
          renderDashboard();
          if (document.getElementById('panel-notebook')?.classList.contains('active')) {
            initNotebookTab();
          }
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
