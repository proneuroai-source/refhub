(function () {
  const api = window.RefHubTools;
  if (!api) return;

  const MOODS = [
    { id: 'colorful', label: 'Colorful' },
    { id: 'bright', label: 'Bright' },
    { id: 'muted', label: 'Muted' },
    { id: 'deep', label: 'Deep' },
    { id: 'dark', label: 'Dark' },
    { id: 'none', label: 'None' },
  ];

  const MAX_SAMPLE_SIDE = 160;
  const PALETTE_SIZE = 4;

  const imgState = {
    mood: 'none',
    eyedropper: false,
    selectedIndex: 0,
    draggingIndex: null,
    sampleWidth: 0,
    sampleHeight: 0,
    sampleData: null,
    hasImage: false,
    objectUrl: null,
    markers: [], // { x, y, rawHsl: { h, s, l }, locked, manualHsl?: { h, s, l } }
    initialMarkers: [],
  };

  const els = {
    moodSelect: document.getElementById('mood-select'),
    moodTrigger: document.getElementById('mood-trigger'),
    moodCurrentLabel: document.getElementById('mood-current-label'),
    moodMenu: document.getElementById('mood-menu'),
    eyedropperBtn: document.getElementById('btn-image-eyedropper'),
    resetBtn: document.getElementById('btn-image-reset'),
    reextractBtn: document.getElementById('btn-image-reextract'),
    replaceBtn: document.getElementById('btn-image-replace'),
    dropzone: document.getElementById('image-dropzone'),
    emptyState: document.getElementById('image-empty-state'),
    previewWrap: document.getElementById('image-preview-wrap'),
    previewImg: document.getElementById('image-preview-img'),
    markersLayer: document.getElementById('image-markers'),
    fileInput: document.getElementById('image-file-input'),
    sampleCanvas: document.getElementById('image-sample-canvas'),
    urlInput: document.getElementById('image-url-input'),
    urlLoadBtn: document.getElementById('btn-image-url-load'),
    errorBox: document.getElementById('image-error'),
    errorText: document.getElementById('image-error-text'),
    errorPickBtn: document.getElementById('btn-image-error-pick'),
    colorsList: document.getElementById('image-colors-list'),
  };

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function rgbToHsl(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case rn:
          h = (gn - bn) / d + (gn < bn ? 6 : 0);
          break;
        case gn:
          h = (bn - rn) / d + 2;
          break;
        default:
          h = (rn - gn) / d + 4;
      }
      h *= 60;
    }

    return {
      h: Math.round(api.normHue(h)),
      s: Math.round(s * 100),
      l: Math.round(l * 100),
    };
  }

  function applyMood(hsl, mood) {
    const h = hsl.h;
    let s = hsl.s;
    let l = hsl.l;

    switch (mood) {
      case 'colorful':
        s = clamp(Math.round(s * 1.25 + 12), 55, 95);
        l = clamp(l, 32, 68);
        break;
      case 'bright':
        s = clamp(Math.round(s * 1.15 + 8), 50, 95);
        l = clamp(Math.round(l * 0.7 + 28), 52, 82);
        break;
      case 'muted':
        s = clamp(Math.round(s * 0.55), 14, 48);
        l = clamp(l, 36, 74);
        break;
      case 'deep':
        s = clamp(Math.round(s * 1.1 + 6), 45, 90);
        l = clamp(Math.round(l * 0.68 + 8), 16, 46);
        break;
      case 'dark':
        s = clamp(Math.round(s * 0.85), 20, 78);
        l = clamp(Math.round(l * 0.5 + 6), 10, 34);
        break;
      case 'none':
      default:
        break;
    }

    return { h, s, l };
  }

  function getEffectiveHsl(marker) {
    if (marker.manualHsl) return marker.manualHsl;
    return applyMood(marker.rawHsl, imgState.mood);
  }

  function showError(message) {
    els.errorText.textContent = message;
    els.errorBox.hidden = false;
  }

  function clearError() {
    els.errorBox.hidden = true;
    els.errorText.textContent = '';
  }

  function renderMoodMenu() {
    const activeMood = MOODS.find((m) => m.id === imgState.mood) || MOODS[5];
    els.moodCurrentLabel.textContent = activeMood.label;
    els.moodMenu.innerHTML = '';

    for (const mood of MOODS) {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(mood.id === imgState.mood));

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mood-option';

      const check = document.createElement('span');
      check.className = 'mood-option-check';
      check.textContent = mood.id === imgState.mood ? '✓' : '';

      const text = document.createElement('span');
      text.textContent = mood.label;

      btn.appendChild(check);
      btn.appendChild(text);
      btn.addEventListener('click', () => {
        imgState.mood = mood.id;
        els.moodMenu.hidden = true;
        els.moodTrigger.setAttribute('aria-expanded', 'false');
        renderMoodMenu();
        syncAndRender();
      });

      li.appendChild(btn);
      els.moodMenu.appendChild(li);
    }
  }

  function samplePixelAt(xNorm, yNorm) {
    if (!imgState.sampleData || !imgState.sampleWidth || !imgState.sampleHeight) {
      return { h: 215, s: 70, l: 50 };
    }
    const px = clamp(Math.round(xNorm * (imgState.sampleWidth - 1)), 0, imgState.sampleWidth - 1);
    const py = clamp(Math.round(yNorm * (imgState.sampleHeight - 1)), 0, imgState.sampleHeight - 1);
    const idx = (py * imgState.sampleWidth + px) * 4;
    const r = imgState.sampleData[idx];
    const g = imgState.sampleData[idx + 1];
    const b = imgState.sampleData[idx + 2];
    return rgbToHsl(r, g, b);
  }

  function extractKeyColors() {
    const { sampleWidth: w, sampleHeight: h, sampleData: data } = imgState;
    if (!data || !w || !h) return [];

    const buckets = new Map();
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const i = (y * w + x) * 4;
        const a = data[i + 3];
        if (a < 128) continue;

        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);

        let entry = buckets.get(key);
        if (!entry) {
          entry = { count: 0, rSum: 0, gSum: 0, bSum: 0, x, y, bestDist: Infinity };
          buckets.set(key, entry);
        }
        entry.count += 1;
        entry.rSum += r;
        entry.gSum += g;
        entry.bSum += b;

        const centerR = ((r >> 4) << 4) + 8;
        const centerG = ((g >> 4) << 4) + 8;
        const centerB = ((b >> 4) << 4) + 8;
        const dist = (r - centerR) ** 2 + (g - centerG) ** 2 + (b - centerB) ** 2;
        if (dist < entry.bestDist) {
          entry.bestDist = dist;
          entry.x = x;
          entry.y = y;
        }
      }
    }

    const clusters = Array.from(buckets.values()).map((entry) => {
      const r = Math.round(entry.rSum / entry.count);
      const g = Math.round(entry.gSum / entry.count);
      const b = Math.round(entry.bSum / entry.count);
      const hsl = rgbToHsl(r, g, b);
      const satWeight = 0.55 + (hsl.s / 100) * 0.9;
      return {
        r,
        g,
        b,
        hsl,
        xNorm: w > 1 ? entry.x / (w - 1) : 0.5,
        yNorm: h > 1 ? entry.y / (h - 1) : 0.5,
        score: entry.count * satWeight,
      };
    });

    clusters.sort((a, b) => b.score - a.score);

    const selected = [];
    const pickWithThreshold = (minRgbDist) => {
      for (const item of clusters) {
        if (selected.length >= PALETTE_SIZE) break;
        const tooClose = selected.some((picked) => {
          const dr = picked.r - item.r;
          const dg = picked.g - item.g;
          const db = picked.b - item.b;
          return Math.hypot(dr, dg, db) < minRgbDist;
        });
        if (!tooClose) {
          selected.push(item);
        }
      }
    };

    pickWithThreshold(64);
    if (selected.length < PALETTE_SIZE) pickWithThreshold(32);
    if (selected.length < PALETTE_SIZE) pickWithThreshold(0);

    return selected.map((item) => ({
      x: clamp(item.xNorm, 0.06, 0.94),
      y: clamp(item.yNorm, 0.06, 0.94),
      rawHsl: samplePixelAt(clamp(item.xNorm, 0.06, 0.94), clamp(item.yNorm, 0.06, 0.94)),
      locked: false,
      manualHsl: null,
    }));
  }

  function renderMarkers() {
    const existing = els.markersLayer.children;
    if (existing.length === imgState.markers.length) {
      imgState.markers.forEach((marker, idx) => {
        const dot = existing[idx];
        const hsl = getEffectiveHsl(marker);
        const hex = api.hslToHex(hsl.h, hsl.s, hsl.l);
        dot.className = `image-marker${idx === imgState.selectedIndex ? ' is-selected' : ''}`;
        dot.style.left = `${marker.x * 100}%`;
        dot.style.top = `${marker.y * 100}%`;
        dot.style.backgroundColor = hex;
        dot.title = `Цвет ${idx + 1}: ${hex}`;
        dot.setAttribute('aria-label', `Маркер ${idx + 1} (${hex})`);
      });
      return;
    }

    els.markersLayer.innerHTML = '';
    imgState.markers.forEach((marker, idx) => {
      const hsl = getEffectiveHsl(marker);
      const hex = api.hslToHex(hsl.h, hsl.s, hsl.l);

      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `image-marker${idx === imgState.selectedIndex ? ' is-selected' : ''}`;
      dot.style.left = `${marker.x * 100}%`;
      dot.style.top = `${marker.y * 100}%`;
      dot.style.backgroundColor = hex;
      dot.title = `Цвет ${idx + 1}: ${hex}`;
      dot.setAttribute('aria-label', `Маркер ${idx + 1} (${hex})`);

      dot.addEventListener('pointerdown', (event) => {
        event.stopPropagation();
        imgState.selectedIndex = idx;
        imgState.draggingIndex = idx;
        dot.setPointerCapture(event.pointerId);
        renderMarkers();
        renderImageColorsList();
      });

      dot.addEventListener('pointermove', (event) => {
        if (imgState.draggingIndex !== idx) return;
        updateMarkerFromPointer(idx, event);
      });

      dot.addEventListener('pointerup', () => {
        if (imgState.draggingIndex === idx) {
          imgState.draggingIndex = null;
        }
      });

      els.markersLayer.appendChild(dot);
    });
  }

  function updateMarkerFromPointer(idx, event) {
    const marker = imgState.markers[idx];
    if (!marker) return;
    const rect = els.previewWrap.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const x = clamp((event.clientX - rect.left) / rect.width, 0.04, 0.96);
    const y = clamp((event.clientY - rect.top) / rect.height, 0.04, 0.96);
    marker.x = x;
    marker.y = y;
    marker.manualHsl = null;
    marker.rawHsl = samplePixelAt(x, y);
    syncAndRender();
  }

  function renderImageColorsList() {
    els.colorsList.innerHTML = '';
    imgState.markers.forEach((marker, idx) => {
      const hsl = getEffectiveHsl(marker);
      const hex = api.hslToHex(hsl.h, hsl.s, hsl.l);

      const row = document.createElement('div');
      row.className = `color-slot${idx === 0 ? ' is-base' : ''}${idx === imgState.selectedIndex ? ' is-selected' : ''}`;
      row.addEventListener('click', () => {
        imgState.selectedIndex = idx;
        renderMarkers();
        renderImageColorsList();
      });

      const dot = document.createElement('span');
      dot.className = 'slot-dot';
      dot.style.backgroundColor = hex;

      const wrap = document.createElement('div');
      wrap.className = 'slot-input-wrap';
      const role = document.createElement('span');
      role.className = 'slot-role';
      role.textContent = idx === 0 ? 'Основной цвет' : `Цвет ${idx + 1}`;

      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'slot-hex-input';
      input.value = hex;
      input.maxLength = 7;
      input.addEventListener('click', (event) => event.stopPropagation());
      input.addEventListener('change', () => {
        const parsed = api.hexToHsl(input.value);
        if (!parsed) {
          input.value = hex;
          return;
        }
        marker.manualHsl = parsed;
        syncAndRender();
      });

      wrap.appendChild(role);
      wrap.appendChild(input);

      const lockBtn = document.createElement('button');
      lockBtn.type = 'button';
      lockBtn.className = `slot-lock-btn${marker.locked ? ' is-locked' : ''}`;
      lockBtn.title = marker.locked ? 'Разблокировать' : 'Заблокировать';
      lockBtn.textContent = marker.locked ? '🔒' : '🔓';
      lockBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        marker.locked = !marker.locked;
        renderImageColorsList();
      });

      row.appendChild(dot);
      row.appendChild(wrap);
      row.appendChild(lockBtn);
      els.colorsList.appendChild(row);
    });
  }

  function syncAndRender() {
    if (!imgState.hasImage || imgState.markers.length === 0) return;
    renderMarkers();
    renderImageColorsList();

    if (api.isImageMode()) {
      const slots = imgState.markers.map((marker) => {
        const hsl = getEffectiveHsl(marker);
        return { ...hsl, locked: marker.locked };
      });
      api.setSlots(slots);
    }
  }

  function processLoadedImage(img, revokeUrl) {
    clearError();
    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;
    if (!natW || !natH) {
      showError('Не удалось прочитать размеры изображения. Попробуйте выбрать локальный файл.');
      return;
    }

    const scale = Math.min(1, MAX_SAMPLE_SIDE / Math.max(natW, natH));
    const sw = Math.max(1, Math.round(natW * scale));
    const sh = Math.max(1, Math.round(natH * scale));

    const canvas = els.sampleCanvas;
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.clearRect(0, 0, sw, sh);
    ctx.drawImage(img, 0, 0, sw, sh);

    try {
      const imageData = ctx.getImageData(0, 0, sw, sh);
      imgState.sampleWidth = sw;
      imgState.sampleHeight = sh;
      imgState.sampleData = imageData.data;
    } catch {
      if (revokeUrl) URL.revokeObjectURL(revokeUrl);
      showError(
        'Сервер этого изображения запрещает чтение пикселей (ошибка CORS). Скачайте картинку и загрузите файл локально.',
      );
      return;
    }

    if (imgState.objectUrl && imgState.objectUrl !== revokeUrl) {
      URL.revokeObjectURL(imgState.objectUrl);
    }
    imgState.objectUrl = revokeUrl || null;
    imgState.hasImage = true;

    els.previewImg.src = img.src;
    els.emptyState.hidden = true;
    els.previewWrap.hidden = false;
    els.dropzone.classList.add('has-image');

    const extracted = extractKeyColors();
    imgState.markers = extracted;
    imgState.initialMarkers = extracted.map((m) => ({
      ...m,
      rawHsl: { ...m.rawHsl },
      manualHsl: null,
    }));
    imgState.selectedIndex = 0;
    syncAndRender();
  }

  function loadFromFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      showError('Пожалуйста, выберите файл изображения (PNG, JPG, WebP, SVG).');
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => processLoadedImage(img, objectUrl);
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      showError('Не удалось декодировать изображение. Попробуйте другой файл.');
    };
    img.src = objectUrl;
  }

  function loadFromUrl(rawUrl) {
    const url = rawUrl.trim();
    if (!url) return;
    clearError();

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => processLoadedImage(img, null);
    img.onerror = () => {
      showError(
        'Не удалось загрузить изображение по ссылке (возможно, источник блокирует CORS). Сохраните файл на компьютер и загрузите локально.',
      );
    };
    img.src = url;
  }

  function setEyedropper(active) {
    imgState.eyedropper = active;
    els.eyedropperBtn.classList.toggle('is-active', active);
    els.eyedropperBtn.setAttribute('aria-pressed', String(active));
    els.previewWrap.classList.toggle('is-eyedropper', active);
  }

  // Dropdown interactions
  els.moodTrigger.addEventListener('click', (event) => {
    event.stopPropagation();
    const isOpen = !els.moodMenu.hidden;
    els.moodMenu.hidden = isOpen;
    els.moodTrigger.setAttribute('aria-expanded', String(!isOpen));
  });

  document.addEventListener('click', (event) => {
    if (!els.moodSelect.contains(event.target)) {
      els.moodMenu.hidden = true;
      els.moodTrigger.setAttribute('aria-expanded', 'false');
    }
  });

  // Toolbar actions
  els.eyedropperBtn.addEventListener('click', () => {
    setEyedropper(!imgState.eyedropper);
  });

  els.resetBtn.addEventListener('click', () => {
    if (!imgState.hasImage) return;
    imgState.mood = 'none';
    imgState.markers = imgState.initialMarkers.map((m) => ({
      ...m,
      rawHsl: { ...m.rawHsl },
      manualHsl: null,
      locked: false,
    }));
    renderMoodMenu();
    syncAndRender();
  });

  els.reextractBtn.addEventListener('click', () => {
    if (!imgState.hasImage) return;
    const fresh = extractKeyColors();
    imgState.markers = imgState.markers.map((prev, idx) => {
      if (prev.locked) return prev;
      return fresh[idx] || prev;
    });
    if (imgState.markers.length === 0) {
      imgState.markers = fresh;
    }
    syncAndRender();
  });

  const openFilePicker = () => els.fileInput.click();
  els.replaceBtn.addEventListener('click', openFilePicker);
  els.errorPickBtn.addEventListener('click', openFilePicker);

  els.fileInput.addEventListener('change', () => {
    const file = els.fileInput.files?.[0];
    if (file) loadFromFile(file);
    els.fileInput.value = '';
  });

  els.urlLoadBtn.addEventListener('click', () => loadFromUrl(els.urlInput.value));
  els.urlInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      loadFromUrl(els.urlInput.value);
    }
  });

  // Eyedropper click on image preview
  els.previewWrap.addEventListener('pointerdown', (event) => {
    if (!imgState.eyedropper || !imgState.hasImage) return;
    if (event.target.classList.contains('image-marker')) return;

    let targetIdx = imgState.selectedIndex;
    if (imgState.markers[targetIdx]?.locked) {
      const unlockedIdx = imgState.markers.findIndex((m) => !m.locked);
      if (unlockedIdx !== -1) targetIdx = unlockedIdx;
    }
    imgState.selectedIndex = targetIdx;
    updateMarkerFromPointer(targetIdx, event);
    setEyedropper(false);
  });

  // Drag-and-drop on dropzone
  els.dropzone.addEventListener('dragover', (event) => {
    event.preventDefault();
    els.dropzone.classList.add('is-dragover');
  });

  els.dropzone.addEventListener('dragleave', () => {
    els.dropzone.classList.remove('is-dragover');
  });

  els.dropzone.addEventListener('drop', (event) => {
    event.preventDefault();
    els.dropzone.classList.remove('is-dragover');
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      loadFromFile(file);
      return;
    }
    const droppedUrl = event.dataTransfer?.getData('text/uri-list') || event.dataTransfer?.getData('text/plain');
    if (droppedUrl && /^https?:\/\//i.test(droppedUrl.trim())) {
      els.urlInput.value = droppedUrl.trim();
      loadFromUrl(droppedUrl);
    }
  });

  // Paste image from clipboard (Ctrl+V)
  document.addEventListener('paste', (event) => {
    if (!api.isImageMode()) return;
    const items = event.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          loadFromFile(file);
          break;
        }
      }
    }
  });

  api.onEnterImageMode = () => {
    if (imgState.hasImage) {
      syncAndRender();
    }
  };

  renderMoodMenu();
})();
