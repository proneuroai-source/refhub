import type { ReferenceItem } from '../data/references';
import { ReferenceCard } from './ReferenceCard';

interface ReferenceGridProps {
  items: ReferenceItem[];
  onSelect: (item: ReferenceItem) => void;
}

export function ReferenceGrid({ items, onSelect }: ReferenceGridProps) {
  return (
    <div className="grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {items.map((item) => (
        <ReferenceCard key={item.id} item={item} onOpen={onSelect} />
      ))}
    </div>
  );
}
