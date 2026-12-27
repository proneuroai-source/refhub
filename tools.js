(function () {
  const SCHEMES = [
    { id: 'analogous', label: 'Аналогичная', offsets: [-30, 0, 30, 60] },
    { id: 'monochrome', label: 'Монохром', offsets: [0, 0, 0, 0] },
    { id: 'shades', label: 'Тени', offsets: [0] },
    { id: 'triad', label: 'Триада', offsets: [0, 120, 240] },
    { id: 'complementary', label: 'Комплементарная', offsets: [0, 180] },
    { id: 'split', label: 'Раздельная', offsets: [0, 150, 210] },
    { id: 'square', label: 'Квадрат', offsets: [0, 90, 180, 270] },
    { id: 'compound', label: 'Составная', offsets: [0, 30, 150, 180] },
  ];

  const state = {
    mode: 'wheel',
    scheme: 'analogous',
    baseHue: 215,
    baseSat: 78,
    baseLight: 52,
    slots: [],
    draggingIndex: null,
  };

  const els = {
    schemePills: document.getElementById('scheme-pills'),
    wheelWrap: document.getElementById('wheel-wrap'),
    wheelCanvas: document.getElementById('wheel-canvas'),
    wheelOverlay: document.getElementById('wheel-overlay'),
    slotsList: document.getElementById('base-colors-list'),
    shadesRows: document.getElementById('shades-rows'),
    copyHexBtn: document.getElementById('btn-copy-hex'),
    copyPaletteBtn: document.getElementById('btn-copy-palette'),
    previewStage: document.getElementById('ui-preview-stage'),
    previewCard: document.getElementById('ui-preview-card'),
    previewTag: document.getElementById('ui-preview-tag'),
    previewTitle: document.getElementById('ui-preview-title'),
    previewDesc: document.getElementById('ui-preview-desc'),
    previewCta: document.getElementById('ui-preview-cta'),
    contrastRatio: document.getElementById('contrast-ratio'),
    contrastGrade: document.getElementById('contrast-grade'),
  };

  function normHue(deg) {
    return ((deg % 360) + 360) % 360;
  }

  function hslToRgb(h, s, l) {
    const sNorm = s / 100;
    const lNorm = l / 100;
    const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = lNorm - c / 2;
    let r = 0;
    let g = 0;
    let b = 0;

    if (h < 60) {
      r = c;
      g = x;
    } else if (h < 120) {
      r = x;
      g = c;
    } else if (h < 180) {
      g = c;
      b = x;
    } else if (h < 240) {
      g = x;
      b = c;
    } else if (h < 300) {
      r = x;
      b = c;
    } else {
      r = c;
      b = x;
    }

    return [
      Math.round((r + m) * 255),
      Math.round((g + m) * 255),
      Math.round((b + m) * 255),
    ];
  }

  function hslToHex(h, s, l) {
    const [r, g, b] = hslToRgb(normHue(h), s, l);
    return (
      '#' +
      [r, g, b]
        .map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase()
    );
  }

  function hexToHsl(hex) {
    const clean = hex.trim().replace(/^#/, '');
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r:
          h = (g - b) / d + (g < b ? 6 : 0);
          break;
        case g:
          h = (b - r) / d + 2;
          break;
        default:
          h = (r - g) / d + 4;
      }
      h *= 60;
    }

    return {
      h: Math.round(normHue(h)),
      s: Math.round(s * 100),
      l: Math.round(l * 100),
    };
  }

  function relativeLuminance(hex) {
    const clean = hex.replace('#', '');
    const rgb = [0, 2, 4].map((i) => {
      const c = parseInt(clean.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }

  function contrastRatio(hexA, hexB) {
    const l1 = relativeLuminance(hexA);
    const l2 = relativeLuminance(hexB);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }

  function isLightColor(hex) {
    return relativeLuminance(hex) > 0.42;
  }

  function buildSlots() {
    const scheme = SCHEMES.find((s) => s.id === state.scheme) || SCHEMES[0];
    const prevLocked = state.slots.filter((slot) => slot.locked);

    state.slots = scheme.offsets.map((offset, idx) => {
      const lockedMatch = prevLocked.find((s) => s.index === idx);
      if (lockedMatch) {
        return lockedMatch;
      }

      if (scheme.id === 'monochrome') {
        const satSteps = [85, 72, 56, 40];
        const lightSteps = [28, 44, 60, 78];
        return {
          index: idx,
          h: state.baseHue,
          s: satSteps[idx] ?? state.baseSat,
          l: lightSteps[idx] ?? state.baseLight,
          locked: false,
        };
      }

      return {
        index: idx,
        h: normHue(state.baseHue + offset),
        s: state.baseSat,
        l: state.baseLight,
        locked: false,
      };
    });
  }

  function buildShadeSteps(slot) {
    if (state.scheme === 'shades') {
      const steps = [
        { l: Math.min(88, slot.l + 12), s: Math.min(98, slot.s + 10) },
        { l: slot.l, s: slot.s },
        { l: Math.max(16, Math.round(slot.l * 0.74)), s: Math.min(96, slot.s + 2) },
        { l: Math.max(10, Math.round(slot.l * 0.5)), s: Math.min(96, slot.s + 4) },
        { l: Math.max(6, Math.round(slot.l * 0.28)), s: Math.min(96, slot.s + 4) },
      ];
      return steps.map((step) => hslToHex(slot.h, step.s, step.l));
    }

    const steps = [
      { l: Math.min(94, slot.l + 34), sDelta: -10 },
      { l: Math.min(82, slot.l + 18), sDelta: -4 },
      { l: slot.l, sDelta: 0 },
      { l: Math.max(22, slot.l - 16), sDelta: 4 },
      { l: Math.max(12, slot.l - 30), sDelta: 6 },
    ];
    return steps.map((step) => {
      const sat = Math.max(18, Math.min(96, slot.s + step.sDelta));
      return hslToHex(slot.h, sat, step.l);
    });
  }

  function getExportHexes() {
    if (state.mode === 'wheel' && state.scheme === 'shades' && state.slots[0]) {
      return buildShadeSteps(state.slots[0]);
    }
    return state.slots.map((s) => hslToHex(s.h, s.s, s.l));
  }

  function drawWheel() {
    const canvas = els.wheelCanvas;
    const size = 310;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 4;

    for (let angle = 0; angle < 360; angle += 1) {
      const start = ((angle - 90 - 1) * Math.PI) / 180;
      const end = ((angle - 90 + 1) * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, start, end);
      ctx.closePath();

      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      grad.addColorStop(0, `hsl(${angle}, 12%, 96%)`);
      grad.addColorStop(0.5, `hsl(${angle}, 72%, 62%)`);
      grad.addColorStop(1, `hsl(${angle}, 92%, 48%)`);
      ctx.fillStyle = grad;
      ctx.fill();
    }
  }

  function renderWheelMarkers() {
    const size = 310;
    const cx = size / 2;
    const cy = size / 2;
    const maxR = size / 2 - 14;
    const svg = els.wheelOverlay;
    svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
    svg.innerHTML = '';

    state.slots.forEach((slot, idx) => {
      const rad = ((slot.h - 90) * Math.PI) / 180;
      const dist = (Math.max(15, Math.min(100, slot.s)) / 100) * maxR;
      const x = cx + Math.cos(rad) * dist;
      const y = cy + Math.sin(rad) * dist;
      const hex = hslToHex(slot.h, slot.s, slot.l);

      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', cx);
      line.setAttribute('y1', cy);
      line.setAttribute('x2', x);
      line.setAttribute('y2', y);
      line.setAttribute('stroke', 'rgba(255,255,255,0.85)');
      line.setAttribute('stroke-width', idx === 0 ? '2.5' : '1.5');
      svg.appendChild(line);

      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', x);
      circle.setAttribute('cy', y);
      circle.setAttribute('r', idx === 0 ? '12' : '9');
      circle.setAttribute('fill', hex);
      circle.setAttribute('stroke', '#ffffff');
      circle.setAttribute('stroke-width', idx === 0 ? '3' : '2');
      circle.classList.add('wheel-marker');
      circle.addEventListener('pointerdown', (event) => {
        event.stopPropagation();
        state.draggingIndex = idx;
        svg.setPointerCapture(event.pointerId);
      });
      svg.appendChild(circle);
    });
  }

  function renderSchemePills() {
    els.schemePills.innerHTML = '';
    for (const scheme of SCHEMES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `scheme-pill${state.scheme === scheme.id ? ' is-active' : ''}`;
      btn.textContent = scheme.label;
      btn.addEventListener('click', () => {
        state.scheme = scheme.id;
        state.slots.forEach((s) => (s.locked = false));
        buildSlots();
        renderAll();
      });
      els.schemePills.appendChild(btn);
    }
  }

  function renderSlots() {
    els.slotsList.innerHTML = '';
    state.slots.forEach((slot, idx) => {
      const hex = hslToHex(slot.h, slot.s, slot.l);
      const row = document.createElement('div');
      row.className = `color-slot${idx === 0 ? ' is-base' : ''}`;

      const dot = document.createElement('span');
      dot.className = 'slot-dot';
      dot.style.backgroundColor = hex;

      const wrap = document.createElement('div');
      wrap.className = 'slot-input-wrap';
      const role = document.createElement('span');
      role.className = 'slot-role';
      role.textContent = idx === 0 ? 'Базовый цвет' : `Оттенок ${idx + 1}`;

      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'slot-hex-input';
      input.value = hex;
      input.maxLength = 7;
      input.addEventListener('change', () => {
        const parsed = hexToHsl(input.value);
        if (!parsed) {
          input.value = hex;
          return;
        }
        if (idx === 0) {
          state.baseHue = parsed.h;
          state.baseSat = Math.max(15, parsed.s);
          state.baseLight = Math.max(20, Math.min(80, parsed.l));
          buildSlots();
        } else {
          slot.h = parsed.h;
          slot.s = parsed.s;
          slot.l = parsed.l;
        }
        renderAll();
      });

      wrap.appendChild(role);
      wrap.appendChild(input);

      const lockBtn = document.createElement('button');
      lockBtn.type = 'button';
      lockBtn.className = `slot-lock-btn${slot.locked ? ' is-locked' : ''}`;
      lockBtn.title = slot.locked ? 'Разблокировать' : 'Заблокировать';
      lockBtn.textContent = slot.locked ? '🔒' : '🔓';
      lockBtn.addEventListener('click', () => {
        slot.locked = !slot.locked;
        renderSlots();
      });

      row.appendChild(dot);
      row.appendChild(wrap);
      row.appendChild(lockBtn);
      els.slotsList.appendChild(row);
    });
  }

  function renderShades() {
    els.shadesRows.innerHTML = '';
    for (const slot of state.slots) {
      const baseHex = hslToHex(slot.h, slot.s, slot.l);
      const shades = buildShadeSteps(slot);

      const row = document.createElement('div');
      row.className = 'shade-row';

      const label = document.createElement('span');
      label.className = 'shade-row-label';
      label.textContent = baseHex;
      row.appendChild(label);

      for (const shadeHex of shades) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'shade-cell';
        cell.style.backgroundColor = shadeHex;
        cell.style.color = isLightColor(shadeHex) ? '#151515' : '#FFFFFF';
        cell.textContent = shadeHex;
        cell.addEventListener('click', async () => {
          await copyText(shadeHex);
          const original = cell.textContent;
          cell.textContent = '✓';
          window.setTimeout(() => {
            cell.textContent = original;
          }, 1200);
        });
        row.appendChild(cell);
      }

      els.shadesRows.appendChild(row);
    }
  }

  function renderPreview() {
    const base = state.slots[0];
    const accentSlot = state.slots[1] || base;
    const baseShades = buildShadeSteps(base);
    const stageBg = baseShades[0];
    const cardBg = '#FFFFFF';
    const textHex = '#151515';
    const accentHex = hslToHex(accentSlot.h, accentSlot.s, accentSlot.l);

    els.previewStage.style.backgroundColor = stageBg;
    els.previewCard.style.backgroundColor = cardBg;
    els.previewCard.style.color = textHex;

    els.previewTag.style.backgroundColor = baseShades[0];
    els.previewTag.style.color = baseShades[4];

    els.previewCta.style.backgroundColor = accentHex;
    els.previewCta.style.color = isLightColor(accentHex) ? '#151515' : '#FFFFFF';

    const ratio = contrastRatio(textHex, cardBg);
    els.contrastRatio.textContent = `${ratio.toFixed(1)}:1`;
    els.contrastGrade.textContent =
      ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'Низкий';
  }

  function renderAll() {
    renderSchemePills();
    renderWheelMarkers();
    renderSlots();
    renderShades();
    renderPreview();
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
  }

  const timers = new WeakMap();
  function flashBtn(btn) {
    const span = btn.querySelector('span');
    if (!span) return;
    if (!btn.dataset.defaultText) btn.dataset.defaultText = span.textContent;
    const prev = timers.get(btn);
    if (prev) window.clearTimeout(prev);
    span.textContent = '✓ Скопировано';
    timers.set(
      btn,
      window.setTimeout(() => {
        span.textContent = btn.dataset.defaultText;
        timers.delete(btn);
      }, 1700),
    );
  }

  function updateFromPointer(event) {
    const rect = els.wheelOverlay.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = event.clientX - cx;
    const dy = event.clientY - cy;
    const angle = normHue((Math.atan2(dy, dx) * 180) / Math.PI + 90);
    const maxR = rect.width / 2 - 14;
    const dist = Math.min(maxR, Math.hypot(dx, dy));
    const sat = Math.round(Math.max(18, Math.min(96, (dist / maxR) * 100)));

    const idx = state.draggingIndex ?? 0;
    if (idx === 0) {
      state.baseHue = Math.round(angle);
      state.baseSat = sat;
      buildSlots();
    } else if (state.slots[idx]) {
      state.slots[idx].h = Math.round(angle);
      state.slots[idx].s = sat;
      state.slots[idx].locked = true;
    }
    renderAll();
  }

  els.wheelOverlay.addEventListener('pointerdown', (event) => {
    state.draggingIndex = 0;
    els.wheelOverlay.setPointerCapture(event.pointerId);
    updateFromPointer(event);
  });

  els.wheelOverlay.addEventListener('pointermove', (event) => {
    if (state.draggingIndex === null) return;
    updateFromPointer(event);
  });

  els.wheelOverlay.addEventListener('pointerup', () => {
    state.draggingIndex = null;
  });

  els.copyHexBtn.addEventListener('click', async () => {
    const hexes = getExportHexes().join(', ');
    await copyText(hexes);
    flashBtn(els.copyHexBtn);
  });

  els.copyPaletteBtn.addEventListener('click', async () => {
    const hexes = getExportHexes();
    const size = 42;
    const gap = 10;
    const width = hexes.length * size + Math.max(0, hexes.length - 1) * gap;
    const circles = hexes
      .map(
        (hex, i) =>
          `<circle cx="${i * (size + gap) + size / 2}" cy="${size / 2}" r="${size / 2 - 1}" fill="${hex}" />`,
      )
      .join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${size}" viewBox="0 0 ${width} ${size}">${circles}</svg>`;
    await copyText(svg);
    flashBtn(els.copyPaletteBtn);
  });

  drawWheel();
  buildSlots();
  renderAll();

  const tabWheel = document.getElementById('tab-mode-wheel');
  const tabImage = document.getElementById('tab-mode-image');
  const panelWheel = document.getElementById('panel-mode-wheel');
  const panelImage = document.getElementById('panel-mode-image');

  function setMode(nextMode) {
    state.mode = nextMode === 'image' ? 'image' : 'wheel';
    const isImage = state.mode === 'image';

    if (tabWheel && tabImage && panelWheel && panelImage) {
      tabWheel.classList.toggle('is-active', !isImage);
      tabWheel.setAttribute('aria-selected', String(!isImage));
      tabImage.classList.toggle('is-active', isImage);
      tabImage.setAttribute('aria-selected', String(isImage));
      panelWheel.hidden = isImage;
      panelImage.hidden = !isImage;
    }

    if (!isImage) {
      buildSlots();
      renderAll();
    } else if (typeof window.RefHubTools?.onEnterImageMode === 'function') {
      window.RefHubTools.onEnterImageMode();
    }
  }

  tabWheel?.addEventListener('click', () => setMode('wheel'));
  tabImage?.addEventListener('click', () => setMode('image'));

  window.RefHubTools = {
    hslToHex,
    hexToHsl,
    normHue,
    isImageMode: () => state.mode === 'image',
    setSlots(nextSlots) {
      if (!Array.isArray(nextSlots) || nextSlots.length === 0) return;
      state.slots = nextSlots.map((slot, index) => ({
        index,
        h: normHue(slot.h),
        s: Math.max(0, Math.min(100, Math.round(slot.s))),
        l: Math.max(0, Math.min(100, Math.round(slot.l))),
        locked: Boolean(slot.locked),
      }));
      renderShades();
      renderPreview();
    },
    onEnterImageMode: null,
  };
})();
