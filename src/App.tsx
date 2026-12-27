import { useMemo, useState } from 'react';
import {
  CollectionControls,
  type CategoryFilterId,
} from './components/CollectionControls';
import { EmptyState } from './components/EmptyState';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ReferenceGrid } from './components/ReferenceGrid';
import { ReferenceModal } from './components/ReferenceModal';
import { ToolsView } from './components/ToolsView';
import { content, type NavTabId } from './data/content';
import { activeReferences, type ReferenceItem } from './data/references';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTabId>('collection');
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilterId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNiche, setSelectedNiche] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('');
  const [selectedTechnique, setSelectedTechnique] = useState('');
  const [onlyAnimated, setOnlyAnimated] = useState(false);
  const [selectedReference, setSelectedReference] =
    useState<ReferenceItem | null>(null);

  const categoryCounts = useMemo(() => {
    const counts = {} as Record<CategoryFilterId, number>;
    for (const cat of content.categories) {
      counts[cat.id] =
        cat.id === 'all'
          ? activeReferences.length
          : activeReferences.filter((item) => item.category === cat.id).length;
    }
    return counts;
  }, []);

  const nicheOptions = useMemo(
    () =>
      Array.from(new Set(activeReferences.map((item) => item.niche))).sort(
        (a, b) => a.localeCompare(b, 'ru'),
      ),
    [],
  );

  const styleOptions = useMemo(
    () =>
      Array.from(new Set(activeReferences.map((item) => item.style))).sort(
        (a, b) => a.localeCompare(b, 'ru'),
      ),
    [],
  );

  const techniqueOptions = useMemo(
    () =>
      Array.from(
        new Set(activeReferences.flatMap((item) => item.techniques)),
      ).sort((a, b) => a.localeCompare(b, 'ru')),
    [],
  );

  const filteredReferences = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return activeReferences.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }

      if (selectedNiche && item.niche !== selectedNiche) {
        return false;
      }

      if (selectedStyle && item.style !== selectedStyle) {
        return false;
      }

      if (selectedTechnique && !item.techniques.includes(selectedTechnique)) {
        return false;
      }

      if (onlyAnimated) {
        const hasAnimationTag = item.tags.some(
          (tag) => tag.toLowerCase() === 'анимация',
        );
        if (item.type !== 'video' && !hasAnimationTag) {
          return false;
        }
      }

      if (query) {
        const haystack = [
          item.code,
          item.title,
          item.niche,
          item.style,
          item.note,
          ...item.tags,
          ...item.techniques,
        ]
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(query)) {
          return false;
        }
      }

      return true;
    });
  }, [
    selectedCategory,
    selectedNiche,
    selectedStyle,
    selectedTechnique,
    onlyAnimated,
    searchQuery,
  ]);

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    searchQuery.trim().length > 0 ||
    selectedNiche !== '' ||
    selectedStyle !== '' ||
    selectedTechnique !== '' ||
    onlyAnimated;

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSelectedNiche('');
    setSelectedStyle('');
    setSelectedTechnique('');
    setOnlyAnimated(false);
  };

  const handleSelectTag = (tag: string) => {
    setSelectedReference(null);
    setSelectedCategory('all');
    setSelectedNiche('');
    setSelectedStyle('');
    setSelectedTechnique('');
    setOnlyAnimated(false);
    setSearchQuery(tag);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111]">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />
      <main>
        {activeTab === 'collection' ? (
          <>
            <Hero total={activeReferences.length} />

            <section className="mx-auto max-w-6xl space-y-6 px-5 pb-20 sm:px-8">
              <CollectionControls
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                categoryCounts={categoryCounts}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedNiche={selectedNiche}
                onNicheChange={setSelectedNiche}
                nicheOptions={nicheOptions}
                selectedStyle={selectedStyle}
                onStyleChange={setSelectedStyle}
                styleOptions={styleOptions}
                selectedTechnique={selectedTechnique}
                onTechniqueChange={setSelectedTechnique}
                techniqueOptions={techniqueOptions}
                onlyAnimated={onlyAnimated}
                onToggleAnimated={() => setOnlyAnimated((prev) => !prev)}
                hasActiveFilters={hasActiveFilters}
                filteredCount={filteredReferences.length}
                onResetFilters={handleResetFilters}
              />

              {filteredReferences.length > 0 ? (
                <ReferenceGrid
                  items={filteredReferences}
                  onSelect={setSelectedReference}
                />
              ) : (
                <EmptyState onReset={handleResetFilters} />
              )}
            </section>
          </>
        ) : (
          <ToolsView />
        )}
      </main>

      {selectedReference && (
        <ReferenceModal
          item={selectedReference}
          onClose={() => setSelectedReference(null)}
          onSelectTag={handleSelectTag}
        />
      )}
    </div>
  );
}

export default App;
