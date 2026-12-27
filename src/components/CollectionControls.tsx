import { ChevronDown, Play, Search, X } from 'lucide-react';
import { content } from '../data/content';

export type CategoryFilterId = (typeof content.categories)[number]['id'];

interface CollectionControlsProps {
  selectedCategory: CategoryFilterId;
  onCategoryChange: (category: CategoryFilterId) => void;
  categoryCounts: Record<CategoryFilterId, number>;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedNiche: string;
  onNicheChange: (value: string) => void;
  nicheOptions: string[];
  selectedStyle: string;
  onStyleChange: (value: string) => void;
  styleOptions: string[];
  selectedTechnique: string;
  onTechniqueChange: (value: string) => void;
  techniqueOptions: string[];
  onlyAnimated: boolean;
  onToggleAnimated: () => void;
  hasActiveFilters: boolean;
  filteredCount: number;
  onResetFilters: () => void;
}

export function CollectionControls({
  selectedCategory,
  onCategoryChange,
  categoryCounts,
  searchQuery,
  onSearchChange,
  selectedNiche,
  onNicheChange,
  nicheOptions,
  selectedStyle,
  onStyleChange,
  styleOptions,
  selectedTechnique,
  onTechniqueChange,
  techniqueOptions,
  onlyAnimated,
  onToggleAnimated,
  hasActiveFilters,
  filteredCount,
  onResetFilters,
}: CollectionControlsProps) {
  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="Категории референсов"
        className="flex flex-wrap items-center gap-2"
      >
        {content.categories.map((category) => {
          const isActive = selectedCategory === category.id;
          const count = categoryCounts[category.id] ?? 0;

          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onCategoryChange(category.id)}
              className={[
                'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer',
                isActive
                  ? 'border-[#111111] bg-[#111111] text-white'
                  : 'border-[#E5E5E2] bg-white text-[#404040] hover:border-[#D4D4D0] hover:text-[#111111]',
              ].join(' ')}
            >
              <span>{category.label}</span>
              <span
                className={[
                  'font-mono text-[11px] tabular-nums',
                  isActive ? 'text-white/75' : 'text-[#8C8C88]',
                ].join(' ')}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="relative flex-1 min-w-[220px]">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8C88]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={content.filters.searchPlaceholder}
            className="h-9 w-full rounded-lg border border-[#E5E5E2] bg-white pl-9 pr-8 text-[13px] text-[#111111] placeholder:text-[#8C8C88] outline-none transition-colors focus:border-[#111111]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Очистить поиск"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#8C8C88] hover:text-[#111111] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <FilterSelect
            ariaLabel={content.filters.nicheLabel}
            value={selectedNiche}
            onChange={onNicheChange}
            placeholder={content.filters.allNichesOption}
            options={nicheOptions}
          />
          <FilterSelect
            ariaLabel={content.filters.styleLabel}
            value={selectedStyle}
            onChange={onStyleChange}
            placeholder={content.filters.allStylesOption}
            options={styleOptions}
          />
          <FilterSelect
            ariaLabel={content.filters.techniqueLabel}
            value={selectedTechnique}
            onChange={onTechniqueChange}
            placeholder={content.filters.allTechniquesOption}
            options={techniqueOptions}
          />

          <button
            type="button"
            aria-pressed={onlyAnimated}
            onClick={onToggleAnimated}
            className={[
              'inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap',
              onlyAnimated
                ? 'border-[#111111] bg-[#111111] text-white'
                : 'border-[#E5E5E2] bg-white text-[#404040] hover:border-[#D4D4D0] hover:text-[#111111]',
            ].join(' ')}
          >
            <Play
              className={[
                'h-3.5 w-3.5 stroke-[2]',
                onlyAnimated ? 'fill-current' : '',
              ].join(' ')}
              aria-hidden="true"
            />
            <span>{content.filters.animatedLabel}</span>
          </button>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex items-center gap-3 pt-0.5 text-[13px] text-[#525252]">
          <span className="font-mono text-[12px] tabular-nums">
            {content.filters.resultsTemplate.replace(
              '{count}',
              String(filteredCount),
            )}
          </span>
          <button
            type="button"
            onClick={onResetFilters}
            className="text-[12px] text-[#737373] underline underline-offset-2 transition-colors hover:text-[#111111] cursor-pointer"
          >
            {content.filters.resetLabel}
          </button>
        </div>
      )}
    </div>
  );
}

interface FilterSelectProps {
  ariaLabel: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  options: string[];
}

function FilterSelect({
  ariaLabel,
  value,
  onChange,
  placeholder,
  options,
}: FilterSelectProps) {
  return (
    <div className="relative">
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={[
          'h-9 appearance-none rounded-lg border bg-white pl-3 pr-8 text-[13px] outline-none transition-colors cursor-pointer',
          value
            ? 'border-[#111111] font-medium text-[#111111]'
            : 'border-[#E5E5E2] text-[#404040] hover:border-[#D4D4D0]',
        ].join(' ')}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#737373]"
        aria-hidden="true"
      />
    </div>
  );
}
