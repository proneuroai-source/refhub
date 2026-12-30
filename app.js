const CATEGORIES = [
  'Все',
  'Русские',
  'Landing page',
  'Сайты',
  'Интерфейсы',
  'Дашборды',
  'UI-Shots',
  'Продукт',
  'E-commerce',
  'Блоки',
  'Механики',
];

const FALLBACK_REFERENCES = [
  {
    id: 'L1',
    code: 'L1',
    title: 'Amber Studio',
    category: 'Landing page',
    platform: 'Web',
    niche: 'Портфолио',
    technique: 'Видео-фон в Hero',
    style: 'Минимализм',
    animated: true,
    preview: 'assets/amber-studio.png',
    url: 'https://amber.framer.media/',
  },
];

const state = {
  items: [],
  view: 'collection',
  category: null,
  search: '',
  platform: '',
  niche: '',
  technique: '',
  style: '',
  animatedOnly: false,
  activeItem: null,
  zoom: 1,
  panX: 0,
  panY: 0,
  isDragging: false,
};

const els = {
  tabbarBtns: document.querySelectorAll('.tabbar-btn'),
  collectionView: document.getElementById('collection-view'),
  toolsView: document.getElementById('tools-view'),
  categoryTabs: document.getElementById('category-tabs'),
  searchInput: document.getElementById('search-input'),
  dropdowns: document.querySelectorAll('.dropdown'),
  animationBtn: document.getElementById('filter-animation'),
  cardsGrid: document.getElementById('cards-grid'),
  emptyState: document.getElementById('empty-state'),
  resetBtn: document.getElementById('reset-filters'),
  scrollTopBtn: document.getElementById('scroll-top-btn'),
  heroRefsCount: document.getElementById('hero-refs-count'),
  heroRefsWord: document.getElementById('hero-refs-word'),
  modal: document.getElementById('ref-modal'),
  modalClose: document.getElementById('modal-close'),
  modalViewport: document.getElementById('modal-viewport'),
  modalZoomStage: document.getElementById('modal-zoom-stage'),
  modalImage: document.getElementById('modal-image'),
  modalVideo: document.getElementById('modal-video'),
  zoomInBtn: document.getElementById('zoom-in'),
  zoomOutBtn: document.getElementById('zoom-out'),
  zoomValue: document.getElementById('zoom-value'),
  modalTitle: document.getElementById('modal-title'),
  modalCode: document.getElementById('modal-code'),
  modalCategory: document.getElementById('modal-category'),
  modalNiche: document.getElementById('modal-niche'),
  modalPalette: document.getElementById('modal-palette'),
  modalCopyPalette: document.getElementById('modal-copy-palette'),
  modalTagsRow: document.getElementById('modal-tags-row'),
  modalNote: document.getElementById('modal-note'),
  modalCopyAi: document.getElementById('modal-copy-ai'),
  modalCopyCode: document.getElementById('modal-copy-code'),
  modalSourceLink: document.getElementById('modal-source-link'),
};

const FOLDER_TO_CATEGORY = {
  'landing page': 'Landing page',
  'лендинги': 'Landing page',
  'sites': 'Сайты',
  'сайты': 'Сайты',
  'interfaces': 'Интерфейсы',
  'интерфейсы': 'Интерфейсы',
  'dashboards': 'Дашборды',
  'дашборды': 'Дашборды',
  'ui-shots': 'UI-Shots',
  'product': 'Продукт',
  'продукт': 'Продукт',
  'e-commerce': 'E-commerce',
  'ecommerce': 'E-commerce',
  'e-comm': 'E-commerce',
  'интернет-магазины': 'E-commerce',
  'магазины': 'E-commerce',
  'blocks': 'Блоки',
  'блоки': 'Блоки',
  'mechanics': 'Механики',
  'механики': 'Механики',
  'русские': 'Русские',
};

const CODE_PREFIX_TO_CATEGORY = {
  R: 'Русские',
  L: 'Landing page',
  S: 'Сайты',
  I: 'Интерфейсы',
  D: 'Дашборды',
  U: 'UI-Shots',
  P: 'Продукт',
  E: 'E-commerce',
  B: 'Блоки',
  M: 'Механики',
};

const CATEGORY_CODE_PREFIX = {
  Продукт: 'P',
  'E-commerce': 'E',
};

function matchesCategory(item, cat) {
  if (cat === 'Все') return true;
  if (cat === 'Русские') {
    if (item.category === 'Русские') return true;
    return (
      Array.isArray(item.tags) &&
      item.tags.some((t) => String(t).trim().toLowerCase() === 'ru')
    );
  }
  if (item.category === cat) return true;
  const expectedPrefix = CATEGORY_CODE_PREFIX[cat];
  if (expectedPrefix && typeof item.code === 'string') {
    return item.code.trim().toUpperCase().startsWith(expectedPrefix);
  }
  return false;
}

const LANGUAGE_TAGS = new Set(['ru', 'en']);

const CANONICAL_NICHES = [
  'Финтех и банки',
  'Недвижимость',
  'AI и SaaS',
  'Портфолио и студии',
  'E-commerce и ритейл',
  'Подписки',
  'Образование',
  'Медицина и здоровье',
  'Фудтех и доставка',
  'Путешествия',
  'Медиа и блоги',
  'B2B и промышленность',
  'Другое',
];

const NICHE_BY_LOWER = new Map([
  ...CANONICAL_NICHES.map((label) => [label.toLowerCase(), label]),
  ['e-commerce', 'E-commerce и ритейл'],
  ['ecommerce', 'E-commerce и ритейл'],
]);

const ANIMATION_TAGS = new Set(['анимация']);

const STYLE_TAGS = new Set([
  'минимализм',
  'швейцарский / типографика',
  'брутализм',
  'темная тема',
  'тёмная тема',
  'светлый / чистый',
  'глассморфизм / градиенты',
  'ретро / винтаж',
  'футуризм / кибер',
  'иллюстративный',
]);

const TECHNIQUE_TAGS = new Set([
  'переход',
  'bento',
  'bento-сетка',
  'скроллителлинг',
  'webgl / interactive',
  '3d и webgl',
  'видеофон',
  'крупная типографика',
  'горизонтальный скролл',
  'интерактивный курсор',
  'лк и профиль',
  'корзина / чекаут',
  'карточка товара',
  'формы / авторизация',
]);

const PLATFORM_TAGS = new Set([
  'web',
  'mobile',
  'web / desktop',
  'mobile / app',
  'tablet / adaptive',
]);

function normalizeEagleItem(raw, index) {
  if (raw && raw.title && raw.code) {
    return raw;
  }

  const fullName = String(raw.name || raw.id || '').trim();
  const codeMatch = fullName.match(/^([A-Za-zА-Яа-я0-9_-]{1,8})\s+[—–-]\s+(.+)$/);
  const code = codeMatch ? codeMatch[1] : `E${index + 1}`;
  const title = codeMatch ? codeMatch[2] : fullName;

  const rawFolder = (Array.isArray(raw.folders) && raw.folders[0]) || 'Без раздела';
  const mappedFolder = FOLDER_TO_CATEGORY[rawFolder.toLowerCase()] || rawFolder;
  const codePrefix = code.charAt(0).toUpperCase();
  const category =
    mappedFolder === 'Без раздела' && CODE_PREFIX_TO_CATEGORY[codePrefix]
      ? CODE_PREFIX_TO_CATEGORY[codePrefix]
      : mappedFolder;

  const tags = Array.isArray(raw.tags) ? raw.tags : [];
  const isMobile =
    tags.some((t) => t.toLowerCase() === 'mobile') ||
    (Number(raw.width) > 0 && Number(raw.height) > Number(raw.width));
  const platform = isMobile ? 'Mobile' : 'Web';

  const mediaExt = String(raw.mediaExt || raw.ext || '').toLowerCase();
  const isVideo = mediaExt === 'mp4' || mediaExt === 'webm';
  const rawMediaPath = raw.mediaPath || '';
  const preview = rawMediaPath.startsWith('/eagle-media/')
    ? `public${rawMediaPath}`
    : rawMediaPath;
  const poster = raw.poster || '';

  const FIT_OVERRIDES = {
    B2: 'cover',
  };

  const width = Number(raw.width) || 0;
  const height = Number(raw.height) || 0;
  const fit =
    FIT_OVERRIDES[code] ||
    FIT_OVERRIDES[raw.id] ||
    (raw.fit === 'contain' || raw.fit === 'cover'
      ? raw.fit
      : isMobile || category === 'Блоки' || (width > 0 && height > 0 && width / height > 1.85)
        ? 'contain'
        : 'cover');

  let niche = '';
  let technique = '';
  let style = '';

  for (const tag of tags) {
    const lower = String(tag || '').trim().toLowerCase();
    if (
      !lower ||
      LANGUAGE_TAGS.has(lower) ||
      ANIMATION_TAGS.has(lower) ||
      PLATFORM_TAGS.has(lower)
    ) {
      continue;
    }
    if (NICHE_BY_LOWER.has(lower)) {
      if (!niche) niche = NICHE_BY_LOWER.get(lower);
    } else if (STYLE_TAGS.has(lower)) {
      if (!style) style = tag;
    } else if (TECHNIQUE_TAGS.has(lower)) {
      if (!technique) technique = tag;
    }
  }

  return {
    id: raw.id,
    code,
    title,
    category,
    platform,
    fit,
    niche,
    technique,
    style,
    tags,
    animated:
      isVideo ||
      tags.some((t) => ['анимация', 'переход'].includes(t.toLowerCase())),
    isVideo,
    preview,
    poster,
    url: raw.url || '',
    palette: Array.isArray(raw.palette) ? raw.palette : [],
    note: raw.annotation || '',
  };
}

async function loadReferences() {
  for (const url of ['src/data/eagle-references.json', 'data/references.json']) {
    try {
      const response = await fetch(url);
      if (!response.ok) continue;
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        return data.map(normalizeEagleItem);
      }
    } catch {
      // try next source
    }
  }
  return FALLBACK_REFERENCES;
}

function closeAllDropdowns(exceptEl = null) {
  for (const dropdown of els.dropdowns) {
    if (dropdown === exceptEl) continue;
    dropdown.classList.remove('is-open');
    const trigger = dropdown.querySelector('.dropdown-trigger');
    const menu = dropdown.querySelector('.dropdown-menu');
    trigger.setAttribute('aria-expanded', 'false');
    menu.hidden = true;
  }
}

function populateDropdown(dropdownEl, values) {
  const filterKey = dropdownEl.dataset.filter;
  const defaultLabel = dropdownEl.dataset.default;
  const menu = dropdownEl.querySelector('.dropdown-menu');
  const labelEl = dropdownEl.querySelector('.dropdown-label');

  const unique = [...new Set(values.filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, 'ru'),
  );
  const options = [{ value: '', label: defaultLabel }].concat(
    unique.map((val) => ({ value: val, label: val })),
  );

  menu.innerHTML = '';
  for (const opt of options) {
    const count = opt.value
      ? state.items.filter((item) => item[filterKey] === opt.value).length
      : state.items.length;

    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `dropdown-option${state[filterKey] === opt.value ? ' is-selected' : ''}`;
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', String(state[filterKey] === opt.value));
    btn.innerHTML = `
      <span class="dropdown-option-label">${opt.label}</span>
      <span class="dropdown-option-meta">
        <span class="dropdown-count">${count}</span>
        <svg class="dropdown-check" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M3.5 8.5L6.5 11.5L12.5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </span>
    `;
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      state[filterKey] = opt.value;
      labelEl.textContent = opt.value || defaultLabel;
      dropdownEl.classList.toggle('has-value', Boolean(opt.value));

      for (const optionBtn of menu.querySelectorAll('.dropdown-option')) {
        const selected = optionBtn === btn;
        optionBtn.classList.toggle('is-selected', selected);
        optionBtn.setAttribute('aria-selected', String(selected));
      }

      closeAllDropdowns();
      renderCards();
    });
    li.appendChild(btn);
    menu.appendChild(li);
  }
}

function renderCategoryTabs() {
  els.categoryTabs.innerHTML = '';

  for (const cat of CATEGORIES) {
    const count =
      cat === 'Все'
        ? state.items.length
        : state.items.filter((item) => matchesCategory(item, cat)).length;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cat-tab${state.category === cat ? ' is-active' : ''}`;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(state.category === cat));
    btn.innerHTML = `<span>${cat}</span><span class="cat-count">${count}</span>`;
    btn.addEventListener('click', () => {
      state.category = state.category === cat ? null : cat;
      renderCategoryTabs();
      renderCards();
    });

    els.categoryTabs.appendChild(btn);
  }
}

function getFilteredItems() {
  const query = state.search.trim().toLowerCase();

  return state.items.filter((item) => {
    if (
      state.category &&
      state.category !== 'Все' &&
      !matchesCategory(item, state.category)
    ) {
      return false;
    }
    if (state.platform && item.platform !== state.platform) {
      return false;
    }
    if (state.niche && item.niche !== state.niche) {
      return false;
    }
    if (state.technique && item.technique !== state.technique) {
      return false;
    }
    if (state.style && item.style !== state.style) {
      return false;
    }
    if (state.animatedOnly && !item.animated) {
      return false;
    }
    if (query) {
      const haystack = [
        item.code,
        item.title,
        item.category,
        item.niche,
        item.technique,
        item.style,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

function renderCards() {
  const filtered = getFilteredItems();
  els.cardsGrid.innerHTML = '';

  if (filtered.length === 0) {
    els.emptyState.hidden = false;
    return;
  }

  els.emptyState.hidden = true;

  for (const item of filtered) {
    const isContain = item.fit === 'contain' || item.platform === 'Mobile';
    const mediaClass = `card-media ${isContain ? 'card-media--contain' : 'card-media--cover'}`;
    const previewBg = isContain ? item.palette?.[0] || '#1c1c1c' : '#ffffff';

    const card = document.createElement('a');
    card.className = 'ref-card';
    card.href = item.url || '#';
    card.addEventListener('click', (event) => {
      event.preventDefault();
      openModal(item);
    });

    const previewBox = document.createElement('div');
    previewBox.className = 'card-preview';
    previewBox.style.backgroundColor = previewBg;

    const showFallback = (reason) => {
      console.warn(`[RefHub] Не удалось загрузить медиа для ${item.code} (${item.title}): ${reason}`, item.preview);
      if (item.poster && item.isVideo) {
        const posterImg = document.createElement('img');
        posterImg.src = item.poster;
        posterImg.alt = item.title;
        posterImg.className = mediaClass;
        previewBox.innerHTML = '';
        previewBox.appendChild(posterImg);
      } else {
        previewBox.style.backgroundColor = item.palette?.[0] || '#1c1c1c';
        previewBox.innerHTML = `<div class="card-media--fallback">${item.code} — ${item.title}</div>`;
      }
    };

    if (item.isVideo) {
      const video = document.createElement('video');
      video.src = item.preview;
      if (item.poster) video.poster = item.poster;
      video.autoplay = false;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.className = mediaClass;

      let posterCaptured = false;
      video.addEventListener('loadeddata', () => {
        if (!item.poster && !posterCaptured && video.duration > 0.2) {
          posterCaptured = true;
          video.currentTime = Math.min(0.25, video.duration * 0.15);
        }
      });
      video.addEventListener('error', () => showFallback('ошибка загрузки видео'));
      previewBox.appendChild(video);

      card.addEventListener('mouseenter', () => {
        video.play().catch(() => {});
      });
      card.addEventListener('mouseleave', () => {
        video.pause();
      });
      card.addEventListener('focusin', () => {
        video.play().catch(() => {});
      });
      card.addEventListener('focusout', (event) => {
        if (!card.contains(event.relatedTarget)) {
          video.pause();
        }
      });

      const badge = document.createElement('span');
      badge.className = 'card-video-badge';
      badge.textContent = '▶ видео';
      previewBox.appendChild(badge);
    } else {
      const img = document.createElement('img');
      img.src = item.preview;
      img.alt = item.title;
      img.loading = 'lazy';
      img.className = mediaClass;
      img.addEventListener('error', () => showFallback('ошибка загрузки изображения'));
      previewBox.appendChild(img);
    }

    const meta = document.createElement('div');
    meta.className = 'card-meta';
    meta.innerHTML = `
      <h2 class="card-title">${item.title}</h2>
      <p class="card-subtitle">${item.code} / ${item.niche || item.category}</p>
    `;

    card.appendChild(previewBox);
    card.appendChild(meta);

    els.cardsGrid.appendChild(card);
  }
}

function bindEvents() {
  for (const btn of els.tabbarBtns) {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      state.view = view;

      for (const b of els.tabbarBtns) {
        const active = b.dataset.view === view;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      }

      els.collectionView.hidden = view !== 'collection';
      els.toolsView.hidden = view !== 'tools';
    });
  }

  els.searchInput.addEventListener('input', (event) => {
    state.search = event.target.value;
    renderCards();
  });

  for (const dropdown of els.dropdowns) {
    const trigger = dropdown.querySelector('.dropdown-trigger');
    const menu = dropdown.querySelector('.dropdown-menu');

    trigger.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = !dropdown.classList.contains('is-open');
      closeAllDropdowns(dropdown);
      dropdown.classList.toggle('is-open', willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
      menu.hidden = !willOpen;
      if (willOpen) {
        menu.classList.remove('is-align-right');
        const rect = menu.getBoundingClientRect();
        if (rect.right > window.innerWidth - 16) {
          menu.classList.add('is-align-right');
        }
      }
    });
  }

  document.addEventListener('click', () => closeAllDropdowns());
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeAllDropdowns();
    }
  });

  els.animationBtn.addEventListener('click', () => {
    state.animatedOnly = !state.animatedOnly;
    els.animationBtn.classList.toggle('is-active', state.animatedOnly);
    els.animationBtn.setAttribute('aria-pressed', String(state.animatedOnly));
    renderCards();
  });

  els.resetBtn.addEventListener('click', () => {
    state.category = null;
    state.search = '';
    state.platform = '';
    state.niche = '';
    state.technique = '';
    state.style = '';
    state.animatedOnly = false;

    els.searchInput.value = '';

    for (const dropdown of els.dropdowns) {
      dropdown.classList.remove('has-value');
      const labelEl = dropdown.querySelector('.dropdown-label');
      labelEl.textContent = dropdown.dataset.default;
      const optionBtns = dropdown.querySelectorAll('.dropdown-option');
      optionBtns.forEach((btn, idx) => {
        btn.classList.toggle('is-selected', idx === 0);
        btn.setAttribute('aria-selected', String(idx === 0));
      });
    }

    els.animationBtn.classList.remove('is-active');
    els.animationBtn.setAttribute('aria-pressed', 'false');

    closeAllDropdowns();
    renderCategoryTabs();
    renderCards();
  });

  els.scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  const footerEl = document.querySelector('.site-footer');
  const updateScrollTopVisibility = () => {
    const scrolledEnough = window.scrollY > 360;
    let overlapsFooter = false;
    if (footerEl) {
      const footerTop = footerEl.getBoundingClientRect().top;
      const btnBottomOffset = window.innerWidth <= 640 ? 24 : 40;
      const btnBottomViewport = window.innerHeight - btnBottomOffset;
      overlapsFooter = footerTop <= btnBottomViewport + 12;
    }
    const isVisible = scrolledEnough && !overlapsFooter;
    els.scrollTopBtn.classList.toggle('is-visible', isVisible);
  };

  window.addEventListener('scroll', updateScrollTopVisibility, { passive: true });
  window.addEventListener('resize', updateScrollTopVisibility, { passive: true });
  updateScrollTopVisibility();

  bindModalEvents();
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }
}

const copyTimers = new WeakMap();

function flashButtonLabel(buttonEl, tempText = '✓ Скопировано') {
  const span = buttonEl.querySelector('span');
  if (!span) return;
  if (!buttonEl.dataset.defaultLabel) {
    buttonEl.dataset.defaultLabel = span.textContent;
  }
  const existingTimer = copyTimers.get(buttonEl);
  if (existingTimer) {
    window.clearTimeout(existingTimer);
  }

  span.textContent = tempText;
  const timer = window.setTimeout(() => {
    span.textContent = buttonEl.dataset.defaultLabel;
    copyTimers.delete(buttonEl);
  }, 1700);
  copyTimers.set(buttonEl, timer);
}

function applyZoomTransform() {
  els.modalZoomStage.style.transform = `translate3d(${state.panX}px, ${state.panY}px, 0) scale(${state.zoom})`;
  els.zoomValue.textContent = `${Math.round(state.zoom * 100)}%`;
  els.zoomOutBtn.disabled = state.zoom <= 1;
  els.zoomInBtn.disabled = state.zoom >= 3;
  els.modalViewport.classList.toggle('is-zoomed', state.zoom > 1);
}

function clampPan(x, y, zoom) {
  if (zoom <= 1) return { x: 0, y: 0 };
  const maxX = ((zoom - 1) * els.modalViewport.clientWidth) / 2;
  const maxY = ((zoom - 1) * els.modalViewport.clientHeight) / 2;
  return {
    x: Math.max(-maxX, Math.min(maxX, x)),
    y: Math.max(-maxY, Math.min(maxY, y)),
  };
}

function setZoom(nextZoom) {
  const clamped = Number(Math.max(1, Math.min(3, nextZoom)).toFixed(2));
  state.zoom = clamped;
  const pan = clampPan(state.panX, state.panY, clamped);
  state.panX = pan.x;
  state.panY = pan.y;
  applyZoomTransform();
}

function resetZoom() {
  state.zoom = 1;
  state.panX = 0;
  state.panY = 0;
  state.isDragging = false;
  els.modalViewport.classList.remove('is-dragging');
  applyZoomTransform();
}

function openModal(item) {
  state.activeItem = item;
  resetZoom();

  if (item.isVideo) {
    els.modalImage.hidden = true;
    els.modalImage.src = '';
    els.modalVideo.hidden = false;
    els.modalVideo.src = item.preview;
    els.modalVideo.currentTime = 0;
    els.modalVideo.play().catch(() => {});
  } else {
    els.modalVideo.pause();
    els.modalVideo.removeAttribute('src');
    els.modalVideo.load();
    els.modalVideo.hidden = true;
    els.modalImage.hidden = false;
    els.modalImage.src = item.preview;
    els.modalImage.alt = item.title;
  }
  els.modalTitle.textContent = item.title;
  els.modalCode.textContent = item.code;
  els.modalCategory.textContent = item.category;

  const rawNicheLower = String(item.niche || '').trim().toLowerCase();
  const modalNicheValue =
    rawNicheLower && !LANGUAGE_TAGS.has(rawNicheLower) && NICHE_BY_LOWER.has(rawNicheLower)
      ? NICHE_BY_LOWER.get(rawNicheLower)
      : '';
  const nicheRow = els.modalNiche.parentElement;
  els.modalNiche.textContent = modalNicheValue;
  if (nicheRow) {
    nicheRow.hidden = !modalNicheValue;
  }

  const sourceTags = Array.isArray(item.tags) && item.tags.length > 0
    ? item.tags
    : [item.technique, item.style].filter(Boolean);

  const seenTags = new Set();
  const nicheLower = modalNicheValue.trim().toLowerCase();
  const modalTags = sourceTags.filter((rawTag) => {
    const clean = String(rawTag || '').trim();
    if (!clean) return false;
    const lower = clean.toLowerCase();
    if (nicheLower && lower === nicheLower) return false;
    if (seenTags.has(lower)) return false;
    seenTags.add(lower);
    return true;
  });

  els.modalTagsRow.innerHTML = '';
  els.modalTagsRow.hidden = modalTags.length === 0;
  for (const tag of modalTags) {
    const tagBtn = document.createElement('button');
    tagBtn.type = 'button';
    tagBtn.className = 'modal-pill-btn';
    tagBtn.innerHTML = `<img src="assets/icn-tag.svg" alt="" aria-hidden="true" class="pill-icn" /><span></span>`;
    tagBtn.querySelector('span').textContent = tag;
    tagBtn.addEventListener('click', () => applyModalTagFilter(tag));
    els.modalTagsRow.appendChild(tagBtn);
  }
  els.modalNote.textContent =
    item.note || 'Пометка не добавлена — можно дописать в Eagle.';

  if (item.url) {
    els.modalSourceLink.href = item.url;
    els.modalSourceLink.hidden = false;
  } else {
    els.modalSourceLink.hidden = true;
  }

  els.modalPalette.innerHTML = '';
  const colors = Array.isArray(item.palette) ? item.palette.slice(0, 10) : [];
  for (const hex of colors) {
    const swatch = document.createElement('button');
    swatch.type = 'button';
    swatch.className = 'palette-swatch';
    swatch.style.backgroundColor = hex;
    swatch.dataset.tooltip = hex;
    swatch.setAttribute('aria-label', `Скопировать цвет ${hex}`);
    swatch.addEventListener('click', async () => {
      await copyText(hex);
      swatch.dataset.tooltip = 'Скопировано';
      swatch.classList.add('is-copied');
      window.setTimeout(() => {
        swatch.dataset.tooltip = hex;
        swatch.classList.remove('is-copied');
      }, 1400);
    });
    els.modalPalette.appendChild(swatch);
  }

  els.modal.hidden = false;
  document.body.style.overflow = 'hidden';
}

function applyModalTagFilter(tag) {
  const lower = String(tag || '').trim().toLowerCase();
  closeModal();

  if (ANIMATION_TAGS.has(lower)) {
    state.animatedOnly = true;
    els.animationBtn.classList.add('is-active');
    els.animationBtn.setAttribute('aria-pressed', 'true');
    renderCards();
    return;
  }

  const filterKey = STYLE_TAGS.has(lower)
    ? 'style'
    : TECHNIQUE_TAGS.has(lower)
      ? 'technique'
      : null;

  if (filterKey) {
    state[filterKey] = tag;
    const dropdown = document.querySelector(`.dropdown[data-filter="${filterKey}"]`);
    if (dropdown) {
      dropdown.classList.add('has-value');
      dropdown.querySelector('.dropdown-label').textContent = tag;
      for (const optionBtn of dropdown.querySelectorAll('.dropdown-option')) {
        const label = optionBtn.querySelector('.dropdown-option-label')?.textContent;
        const selected = label === tag;
        optionBtn.classList.toggle('is-selected', selected);
        optionBtn.setAttribute('aria-selected', String(selected));
      }
    }
  } else {
    state.search = tag;
    els.searchInput.value = tag;
  }

  renderCards();
}

function closeModal() {
  if (els.modal.hidden) return;
  els.modalVideo.pause();
  els.modalVideo.removeAttribute('src');
  els.modalVideo.load();
  els.modal.hidden = true;
  document.body.style.overflow = '';
  state.activeItem = null;
  resetZoom();
}

function bindModalEvents() {
  let dragStart = { x: 0, y: 0, panX: 0, panY: 0 };

  els.modalClose.addEventListener('click', closeModal);
  els.modal.addEventListener('click', (event) => {
    if (event.target === els.modal) closeModal();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !els.modal.hidden) {
      closeModal();
    }
  });

  els.modalViewport.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      const delta = event.deltaY < 0 ? 0.2 : -0.2;
      setZoom(state.zoom + delta);
    },
    { passive: false },
  );

  els.modalViewport.addEventListener('dblclick', resetZoom);

  els.modalViewport.addEventListener('mousedown', (event) => {
    if (state.zoom <= 1 || event.button !== 0) return;
    if (event.target.closest('.modal-zoom-controls')) return;
    event.preventDefault();
    state.isDragging = true;
    els.modalViewport.classList.add('is-dragging');
    dragStart = {
      x: event.clientX,
      y: event.clientY,
      panX: state.panX,
      panY: state.panY,
    };
  });

  window.addEventListener('mousemove', (event) => {
    if (!state.isDragging) return;
    const dx = event.clientX - dragStart.x;
    const dy = event.clientY - dragStart.y;
    const clamped = clampPan(dragStart.panX + dx, dragStart.panY + dy, state.zoom);
    state.panX = clamped.x;
    state.panY = clamped.y;
    applyZoomTransform();
  });

  window.addEventListener('mouseup', () => {
    if (!state.isDragging) return;
    state.isDragging = false;
    els.modalViewport.classList.remove('is-dragging');
  });

  els.zoomInBtn.addEventListener('click', () => setZoom(state.zoom + 0.25));
  els.zoomOutBtn.addEventListener('click', () => setZoom(state.zoom - 0.25));
  els.zoomValue.addEventListener('click', resetZoom);

  els.modalCopyPalette.addEventListener('click', async () => {
    const colors = state.activeItem?.palette || [];
    const size = 42;
    const gap = 10;
    const width = colors.length * size + Math.max(0, colors.length - 1) * gap;
    const circles = colors
      .map(
        (hex, idx) =>
          `<circle cx="${idx * (size + gap) + size / 2}" cy="${size / 2}" r="${size / 2 - 1}" fill="${hex}" />`,
      )
      .join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${size}" viewBox="0 0 ${width} ${size}">${circles}</svg>`;
    await copyText(svg);
    flashButtonLabel(els.modalCopyPalette, '✓ Скопировано');
  });

  els.modalCopyAi.addEventListener('click', async () => {
    const item = state.activeItem;
    if (!item) return;
    const tags = Array.isArray(item.tags) && item.tags.length > 0
      ? item.tags
      : [item.technique, item.style].filter(Boolean);

    const text = [
      `Код: ${item.code}`,
      `Название: ${item.title}`,
      `Раздел: ${item.category}`,
      `Ниша: ${item.niche || '—'}`,
      `Платформа: ${item.platform}`,
      `Палитра: ${(item.palette || []).join(', ') || '—'}`,
      `Теги: ${tags.join(', ') || '—'}`,
      `Ссылка: ${item.url || '—'}`,
      `На что обратить внимание: ${item.note || '—'}`,
      '',
      'Инструкция для AI: используй этот референс как ориентир по структуре и композиции. Не копируй тексты, тематику и случайные детали оригинала — подставляй их строго под текущую задачу пользователя.',
    ].join('\n');
    await copyText(text);
    flashButtonLabel(els.modalCopyAi, '✓ Скопировано');
  });

  els.modalCopyCode.addEventListener('click', async () => {
    if (!state.activeItem) return;
    await copyText(state.activeItem.code);
    flashButtonLabel(els.modalCopyCode, '✓ Скопировано');
  });
}

function formatRefWord(count) {
  const mod100 = Math.abs(count) % 100;
  const mod10 = mod100 % 10;
  if (mod100 >= 11 && mod100 <= 14) return 'рефов';
  if (mod10 === 1) return 'реф';
  if (mod10 >= 2 && mod10 <= 4) return 'рефа';
  return 'рефов';
}

async function init() {
  state.items = await loadReferences();

  if (els.heroRefsCount && els.heroRefsWord) {
    const total = state.items.length;
    els.heroRefsCount.textContent = String(total);
    els.heroRefsWord.textContent = formatRefWord(total);
  }

  const notAnimation = (val) =>
    Boolean(val) && !ANIMATION_TAGS.has(String(val).trim().toLowerCase());
  const isCanonicalNiche = (val) =>
    Boolean(val) && NICHE_BY_LOWER.has(String(val).trim().toLowerCase());

  const valuesByFilter = {
    platform: ['Web', 'Mobile', ...state.items.map((item) => item.platform)],
    niche: state.items.map((item) => item.niche).filter(isCanonicalNiche),
    technique: state.items.map((item) => item.technique).filter(notAnimation),
    style: state.items.map((item) => item.style),
  };

  for (const dropdown of els.dropdowns) {
    const key = dropdown.dataset.filter;
    populateDropdown(dropdown, valuesByFilter[key] || []);
  }

  renderCategoryTabs();
  renderCards();
  bindEvents();
}

init();
