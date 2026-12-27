import { useState, type MouseEvent } from 'react';
import { ArrowUpRight, Check, Copy, Play } from 'lucide-react';
import { content } from '../data/content';
import type { ReferenceItem } from '../data/references';
import { PreviewArtwork } from './PreviewArtwork';

interface ReferenceCardProps {
  item: ReferenceItem;
  onOpen: (item: ReferenceItem) => void;
}

export function ReferenceCard({ item, onOpen }: ReferenceCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    try {
      await navigator.clipboard.writeText(item.code);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = item.code;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <article
      className="group flex flex-col cursor-pointer focus:outline-none"
      role="button"
      tabIndex={0}
      aria-label={`Открыть референс ${item.title}`}
      onClick={() => onOpen(item)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen(item);
        }
      }}
    >
      <div className="relative aspect-video overflow-hidden rounded-lg border border-[#E7E7E4] bg-neutral-100 transition-shadow group-focus-visible:ring-2 group-focus-visible:ring-[#111111] group-focus-visible:ring-offset-2">
        <PreviewArtwork item={item} size="card" />

        {/* Subtle hover overlay with quick actions */}
        <div className="absolute inset-0 flex items-start justify-between p-2.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 bg-gradient-to-b from-black/20 via-transparent to-transparent">
          <button
            type="button"
            onClick={handleCopyCode}
            className={[
              'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium shadow-sm backdrop-blur-sm transition-colors cursor-pointer',
              copied
                ? 'border-[#111111] bg-[#111111] text-white'
                : 'border-white/60 bg-white/92 text-[#111111] hover:bg-white',
            ].join(' ')}
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 stroke-[2.25]" aria-hidden="true" />
                <span>{content.card.copiedCode}</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3 stroke-[1.9]" aria-hidden="true" />
                <span>{content.card.copyCode}</span>
              </>
            )}
          </button>

          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noreferrer"
              onClick={(event) => event.stopPropagation()}
              aria-label={`${content.card.openLinkAria}: ${item.title}`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/60 bg-white/92 text-[#111111] shadow-sm backdrop-blur-sm transition-colors hover:bg-white"
            >
              <ArrowUpRight className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />
            </a>
          )}
        </div>

        {item.type === 'video' && (
          <span className="pointer-events-none absolute bottom-2 right-2 inline-flex items-center gap-1 rounded bg-[#111111]/80 px-1.5 py-0.5 text-[10px] font-medium tracking-[0.01em] text-white backdrop-blur-sm">
            <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
            <span>{content.card.videoBadge}</span>
          </span>
        )}
      </div>

      <div className="mt-2.5 flex flex-col gap-0.5 px-0.5">
        <h2 className="truncate text-[14px] font-medium leading-[1.35] text-[#111111]">
          {item.title}
        </h2>
        <p className="truncate font-mono text-[12px] leading-[1.4] text-[#737373]">
          {item.code} / {item.niche}
        </p>
      </div>
    </article>
  );
}
