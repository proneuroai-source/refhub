import { content } from './content';

export type ReferenceCategory =
  | 'landings'
  | 'websites'
  | 'interfaces'
  | 'dashboards'
  | 'blocks'
  | 'mechanics'
  | 'uncategorized';

export type ReferenceMediaType = 'image' | 'video';

export interface ReferenceItem {
  id: string;
  code: string;
  title: string;
  category: ReferenceCategory;
  categoryLabel: string;
  eagleFolder: string;
  niche: string;
  style: string;
  techniques: string[];
  type: ReferenceMediaType;
  palette: string[];
  note: string;
  url: string;
  tags: string[];
  addedAt: string;
  mediaUrl?: string;
}

export const references: ReferenceItem[] = [
  {
    id: 'amber-studio',
    code: 'L1',
    title: 'Amber Studio',
    category: 'landings',
    categoryLabel: 'Лендинги',
    eagleFolder: 'Landing Page',
    niche: 'Портфолио',
    style: 'Минимализм',
    techniques: ['Крупная типографика', 'Модульная сетка'],
    type: 'image',
    palette: ['#F6F3EE', '#1C1917', '#D97706', '#92400E', '#A8A29E', '#FFFFFF'],
    note: 'Тёплый минималистичный лендинг дизайн-студии с крупной типографикой, чёткой модульной сеткой и сдержанными янтарными акцентами.',
    url: 'https://amber.studio',
    tags: ['minimal', 'editorial', 'grid', 'typography'],
    addedAt: '2026-12-20',
  },
  {
    id: 'trading-course',
    code: 'L2',
    title: 'Курс по трейдингу',
    category: 'landings',
    categoryLabel: 'Лендинги',
    eagleFolder: 'Landing Page',
    niche: 'EdTech / Финансы',
    style: 'Инфобизнес',
    techniques: ['Крупная типографика', 'Контрастный CTA'],
    type: 'image',
    palette: ['#062815', '#0B4A26', '#E5C158', '#FFFFFF', '#111813'],
    note: 'Классический продающий лендинг под СНГ-аудиторию (курсы по трейдингу). Тёмно-зелёный градиент с графиками на фоне, вырезанный портрет спикера, крупный капс с акцентами на цифрах, массивная золотая кнопка CTA («Занять место»), нижняя сетка из 4 преимуществ и светлый блок «болей/целей» поверх тёмного фона.',
    url: '',
    tags: ['Инфобизнес', 'RU-рынок', 'Личный бренд', 'Тёмный фон'],
    addedAt: '2026-12-22',
  },
  {
    id: 'kanso-notes',
    code: 'W1',
    title: 'Kanso Notes',
    category: 'websites',
    categoryLabel: 'Сайты',
    eagleFolder: 'Sites',
    niche: 'Продуктивность',
    style: 'Светлый UI',
    techniques: ['Воздух и ритм', 'Двухколоночная сетка'],
    type: 'image',
    palette: ['#FAFAFA', '#111111', '#52525B', '#E4E4E7', '#2563EB', '#FFFFFF'],
    note: 'Спокойный многостраничный сайт приложения для заметок. Отличный баланс воздуха, читабельные колонки и чистая иерархия.',
    url: 'https://kansonotes.example',
    tags: ['saas', 'clean', 'light-ui', 'documentation'],
    addedAt: '2026-12-18',
  },
  {
    id: 'command-flow',
    code: 'I1',
    title: 'Command Flow',
    category: 'interfaces',
    categoryLabel: 'Интерфейсы',
    eagleFolder: 'Interfaces',
    niche: 'DevTools',
    style: 'Утилитарный',
    techniques: ['Командная палитра', 'Микроанимация'],
    type: 'image',
    palette: ['#FFFFFF', '#F3F4F6', '#0F172A', '#64748B', '#4F46E5', '#E2E8F0'],
    note: 'Интерфейс командного центра с быстрым поиском по клавише, чистыми состояниями фокуса и плавным переключением вкладок.',
    url: 'https://commandflow.example',
    tags: ['interface', 'command', 'Анимация', 'shortcuts'],
    addedAt: '2026-12-16',
  },
  {
    id: 'pulse-metrics',
    code: 'D1',
    title: 'Pulse Metrics',
    category: 'dashboards',
    categoryLabel: 'Дашборды',
    eagleFolder: 'Dashboards',
    niche: 'Аналитика',
    style: 'Утилитарный',
    techniques: ['Моноширинные цифры', 'Тонкие разделители'],
    type: 'image',
    palette: ['#FFFFFF', '#F4F4F5', '#18181B', '#71717A', '#16A34A', '#E4E4E7'],
    note: 'Светлый дашборд продуктовой аналитики с моноширинными цифрами, компактной боковой навигацией и тонкими разделителями.',
    url: 'https://pulsemetrics.example',
    tags: ['dashboard', 'analytics', 'tables', 'kpi'],
    addedAt: '2026-12-15',
  },
  {
    id: 'pricing-matrix',
    code: 'B1',
    title: 'Pricing Matrix',
    category: 'blocks',
    categoryLabel: 'Блоки',
    eagleFolder: 'Blocks',
    niche: 'SaaS',
    style: 'Светлый UI',
    techniques: ['Сравнение тарифов', 'Переключатель'],
    type: 'image',
    palette: ['#FFFFFF', '#F9FAFB', '#111827', '#6B7280', '#0F172A', '#E5E7EB'],
    note: 'Блок тарифов с переключателем месяц/год, выровненными списками функций и аккуратным выделением рекомендуемого плана.',
    url: 'https://uiblocks.example/pricing-matrix',
    tags: ['pricing', 'comparison', 'toggle', 'section'],
    addedAt: '2026-12-12',
  },
  {
    id: 'magnetic-dock',
    code: 'M1',
    title: 'Magnetic Dock',
    category: 'mechanics',
    categoryLabel: 'Механики',
    eagleFolder: 'Mechanics',
    niche: 'UI-анимации',
    style: 'Интерактивный',
    techniques: ['Пружинная физика', 'Микроанимация'],
    type: 'video',
    palette: ['#F3F4F6', '#111827', '#374151', '#6366F1', '#D1D5DB', '#FFFFFF'],
    note: 'Видео-референс плавного увеличения иконок при наведении курсора с пружинной физикой и мягкой тенью.',
    url: 'https://interactions.example/magnetic-dock',
    tags: ['motion', 'hover', 'spring', 'dock', 'Анимация'],
    addedAt: '2026-12-10',
  },
  {
    id: 'mono-archive',
    code: 'W2',
    title: 'Mono Archive',
    category: 'websites',
    categoryLabel: 'Сайты',
    eagleFolder: 'Sites',
    niche: 'Архитектура',
    style: 'Швейцарский стиль',
    techniques: ['Модульная сетка', 'Индексация'],
    type: 'image',
    palette: ['#F5F5F4', '#0C0A09', '#57534E', '#D6D3D1', '#78716C', '#FAFAF9'],
    note: 'Каталог архитектурных проектов в швейцарской сетке с индексированной нумерацией и строгим монохромным оформлением.',
    url: 'https://monoarchive.example',
    tags: ['swiss-grid', 'archive', 'monochrome', 'gallery'],
    addedAt: '2026-12-08',
  },
  {
    id: 'feature-bento',
    code: 'B2',
    title: 'Feature Bento Grid',
    category: 'blocks',
    categoryLabel: 'Блоки',
    eagleFolder: 'Blocks',
    niche: 'DevTools',
    style: 'Минимализм',
    techniques: ['Бенто-сетка', 'Тонкие разделители'],
    type: 'image',
    palette: ['#FAFAFA', '#171717', '#737373', '#E5E5E5', '#0EA5E9', '#FFFFFF'],
    note: 'Компактная бенто-сетка преимуществ с разноразмерными карточками, лаконичными иконками и акцентом на одном ключевом сценарии.',
    url: 'https://uiblocks.example/feature-bento',
    tags: ['bento', 'features', 'cards', 'grid'],
    addedAt: '2026-12-05',
  },
];

interface EagleRawItem {
  id: string;
  name: string;
  url?: string;
  annotation?: string;
  tags?: string[];
  ext?: string;
  width?: number;
  height?: number;
  folders?: string[];
  palette?: string[];
  mediaPath?: string | null;
  mediaExt?: string | null;
  mtime?: number;
}

const eagleModules = import.meta.glob<{ default: EagleRawItem[] }>(
  './eagle-references.json',
  { eager: true },
);

function mapEagleItem(raw: EagleRawItem, index: number): ReferenceItem {
  const fullName = String(raw.name || raw.id).trim();
  const codeMatch = fullName.match(/^([A-Za-zА-Яа-я0-9_-]{1,8})\s+[—-]\s+(.+)$/);
  const code = codeMatch ? codeMatch[1] : `E${index + 1}`;
  const title = codeMatch ? codeMatch[2] : fullName;

  const primaryFolder = raw.folders?.[0] || 'Без раздела';
  const matchedCategory = content.categories.find(
    (cat) =>
      cat.id !== 'all' &&
      (cat.eagleFolder?.toLowerCase() === primaryFolder.toLowerCase() ||
        cat.label.toLowerCase() === primaryFolder.toLowerCase()),
  );

  const category: ReferenceCategory = matchedCategory
    ? (matchedCategory.id as ReferenceCategory)
    : 'uncategorized';
  const categoryLabel = matchedCategory ? matchedCategory.label : primaryFolder;

  const tags = Array.isArray(raw.tags) ? raw.tags : [];
  const isVideo =
    raw.mediaExt === 'mp4' ||
    raw.mediaExt === 'webm' ||
    raw.ext === 'mp4' ||
    raw.ext === 'webm';

  return {
    id: raw.id,
    code,
    title,
    category,
    categoryLabel,
    eagleFolder: primaryFolder,
    niche: tags[0] || primaryFolder,
    style: 'Из Eagle',
    techniques: tags.slice(0, 2),
    type: isVideo ? 'video' : 'image',
    palette:
      Array.isArray(raw.palette) && raw.palette.length > 0
        ? raw.palette
        : ['#FAFAFA', '#111111', '#525252', '#E5E5E2', '#FFFFFF'],
    note: raw.annotation || '',
    url: raw.url || '',
    tags,
    addedAt: raw.mtime
      ? new Date(raw.mtime).toISOString().slice(0, 10)
      : '2026-12-23',
    mediaUrl: raw.mediaPath || undefined,
  };
}

const eagleRaw = Object.values(eagleModules)[0]?.default;

export const activeReferences: ReferenceItem[] =
  Array.isArray(eagleRaw) && eagleRaw.length > 0
    ? eagleRaw.map(mapEagleItem)
    : references;
