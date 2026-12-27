import { SearchX } from 'lucide-react';
import { content } from '../data/content';

interface EmptyStateProps {
  onReset: () => void;
}

export function EmptyState({ onReset }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#DCDCD8] bg-white/70 px-6 py-16 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E5E2] bg-[#FAFAFA] text-[#737373]">
        <SearchX className="h-5 w-5 stroke-[1.6]" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-[15px] font-medium text-[#111111]">
        {content.emptyState.title}
      </h2>
      <p className="mt-1.5 max-w-[38ch] text-[13px] leading-[1.55] text-[#666666]">
        {content.emptyState.description}
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-5 inline-flex h-9 items-center rounded-lg border border-[#111111] bg-[#111111] px-4 text-[13px] font-medium text-white transition-opacity hover:opacity-90 cursor-pointer"
      >
        {content.emptyState.actionLabel}
      </button>
    </div>
  );
}
