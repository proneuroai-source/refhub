export const content = {
  meta: {
    appName: 'RefHub',
    appSuffix: 'база',
    title: 'RefHub — база референсов',
  },
  header: {
    logo: 'RefHub',
    subtitle: 'база',
    nav: [
      {
        id: 'collection' as const,
        label: 'Коллекция',
      },
      {
        id: 'tools' as const,
        label: 'Инструменты',
        badge: 'Скоро',
      },
    ],
  },
  hero: {
    eyebrow: 'База',
    title: 'Коллекция референсов',
    subtitleTemplate:
      'Сайты, лендинги, интерфейсы, блоки и механики для дизайна и вайб-кодинга. {total} рефов, база пополняется',
  },
  categories: [
    { id: 'all', label: 'Все', eagleFolder: null },
    { id: 'landings', label: 'Лендинги', eagleFolder: 'Landing Page' },
    { id: 'websites', label: 'Сайты', eagleFolder: 'Sites' },
    { id: 'interfaces', label: 'Интерфейсы', eagleFolder: 'Interfaces' },
    { id: 'dashboards', label: 'Дашборды', eagleFolder: 'Dashboards' },
    { id: 'blocks', label: 'Блоки', eagleFolder: 'Blocks' },
    { id: 'mechanics', label: 'Механики', eagleFolder: 'Mechanics' },
  ],
  filters: {
    searchPlaceholder: 'Поиск: код, ниша, приём...',
    nicheLabel: 'Ниша',
    allNichesOption: 'Любая ниша',
    styleLabel: 'Стиль',
    allStylesOption: 'Любой стиль',
    techniqueLabel: 'Приём',
    allTechniquesOption: 'Любой приём',
    animatedLabel: 'С анимацией',
    formatLabel: 'Формат',
    formats: {
      all: 'Все',
      image: 'Статика',
      video: 'Видео',
    },
    sortLabel: 'Сортировка',
    sortOptions: [
      { id: 'newest', label: 'Сначала новые' },
      { id: 'oldest', label: 'Сначала старые' },
      { id: 'title', label: 'По алфавиту' },
    ],
    resultsTemplate: 'Найдено: {count}',
    resetLabel: 'Сбросить фильтры',
  },
  card: {
    videoBadge: 'видео',
    copyCode: 'Копировать код',
    copiedCode: 'Скопировано',
    openLinkAria: 'Открыть ссылку',
  },
  emptyState: {
    title: 'Ничего не найдено',
    description:
      'Попробуйте изменить поисковый запрос или сбросить выбранные фильтры.',
    actionLabel: 'Сбросить фильтры',
  },
  modal: {
    closeLabel: 'Закрыть',
    openUrlLabel: 'Открыть источник',
    sendToFigmaLabel: 'В Figma',
    copyContextLabel: 'Копировать контекст для AI',
    copyCodeLabel: 'Копировать код',
    copyPaletteLabel: 'Скопировать палитру',
    copiedFeedback: 'Скопировано',
    whatToTakeLabel: 'Что забрать',
    emptyNote: 'Пометка не добавлена — можно дописать в Eagle.',
    videoPosterLabel: 'Видео-референс (превью)',
    metaLabels: {
      code: 'Код',
      category: 'Раздел',
      niche: 'Ниша',
    },
    fields: {
      category: 'Раздел',
      eagleFolder: 'Папка в Eagle',
      niche: 'Ниша',
      type: 'Формат',
      palette: 'Палитра',
      note: 'Заметка',
      url: 'Источник',
      tags: 'Теги',
    },
    typeLabels: {
      image: 'Изображение',
      video: 'Видео',
    },
  },
  tools: {
    eyebrow: 'В работе',
    badge: 'Скоро',
    title: 'Инструменты',
    description:
      'Рабочие микросервисы, которые постепенно добавляю в RefHub — для себя и других дизайнеров.',
    items: [
      {
        id: 'font-pairs',
        title: 'Подбор шрифтовых пар',
        status: 'Скоро',
        description:
          'Сочетания заголовков и наборных шрифтов с живым превью для интерфейсов и лендингов.',
      },
      {
        id: 'color-schemes',
        title: 'Цветовые схемы',
        status: 'Скоро',
        description:
          'Быстрая сборка гармоничных палитр с проверкой контраста и экспортом в Figma.',
      },
      {
        id: 'new-tool',
        title: 'Новый инструмент',
        status: 'В планах',
        description:
          'Место для следующей утилиты в экосистеме RefHub — появится по мере развития базы.',
      },
    ],
  },
  feedback: {
    showWhenPublic: false,
    title: 'Предложить референс или идею',
    description:
      'Заметили ошибку, не хватает нужной ниши или хотите поделиться сильным сайтом? Напишите короткую заметку.',
    placeholder: 'Ссылка или короткое сообщение…',
    submitLabel: 'Отправить',
    successMessage: 'Спасибо, сообщение сохранено.',
  },
} as const;

export type NavTabId = (typeof content.header.nav)[number]['id'];
