import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { content } from '../data/content';
import type { ReferenceItem } from '../data/references';
import { PreviewArtwork } from './PreviewArtwork';

interface ReferenceModalProps {
  item: ReferenceItem;
  onClose: () => void;
  onSelectTag: (tag: string) => void;
}

async function copyText(text: string): Promise<void> {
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

function buildPaletteSvg(colors: string[]): string {
  const size = 40;
  const gap = 12;
  const width = colors.length * size + Math.max(0, colors.length - 1) * gap;
  const height = size;

  const circles = colors
    .map((hex, idx) => {
      const cx = idx * (size + gap) + size / 2;
      const cy = size / 2;
      return `  <circle cx="${cx}" cy="${cy}" r="${size / 2 - 1}" fill="${hex}" stroke="#E5E5E2" stroke-width="1" />`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n${circles}\n</svg>`;
}

function buildAiContext(item: ReferenceItem): string {
  const noteText = item.note.trim() || content.modal.emptyNote;
  const screenshotPath =
    item.mediaUrl ||
    `/references/${item.code.toLowerCase()}-${item.id}.${item.type === 'video' ? 'mp4' : 'png'}`;

  return [
    `Референс: ${item.code} — ${item.title}`,
    `Раздел: ${item.categoryLabel} (${item.eagleFolder})`,
    `Ниша: ${item.niche}`,
    `Стиль: ${item.style}`,
    `Приёмы: ${item.techniques.join(', ')}`,
    `Формат: ${content.modal.typeLabels[item.type]}`,
    `Палитра (HEX): ${item.palette.join(', ')}`,
    `Теги: ${item.tags.join(', ')}`,
    `Что забрать: ${noteText}`,
    `Скриншот: ${screenshotPath}`,
    `Источник: ${item.url || 'не указан'}`,
  ].join('\n');
}

export function ReferenceModal({
  item,
  onClose,
  onSelectTag,
}: ReferenceModalProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [copiedFigma, setCopiedFigma] = useState(false);
  const [copiedContext, setCopiedContext] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  const clampPan = useCallback((nextX: number, nextY: number, scale: number) => {
    if (scale <= 1 || !viewportRef.current) {
      return { x: 0, y: 0 };
    }
    const { clientWidth, clientHeight } = viewportRef.current;
    const maxX = ((scale - 1) * clientWidth) / 2;
    const maxY = ((scale - 1) * clientHeight) / 2;
    return {
      x: Math.max(-maxX, Math.min(maxX, nextX)),
      y: Math.max(-maxY, Math.min(maxY, nextY)),
    };
  }, []);

  const updateZoom = useCallback(
    (nextZoomRaw: number) => {
      const nextZoom = Number(Math.max(1, Math.min(3, nextZoomRaw)).toFixed(2));
      setZoom(nextZoom);
      setPan((prev) => clampPan(prev.x, prev.y, nextZoom));
    },
    [clampPan],
  );

  const resetZoom = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    resetZoom();
  }, [item.id, resetZoom]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const delta = event.deltaY < 0 ? 0.2 : -0.2;
      setZoom((prevZoom) => {
        const nextZoom = Number(
          Math.max(1, Math.min(3, prevZoom + delta)).toFixed(2),
        );
        setPan((prevPan) => clampPan(prevPan.x, prevPan.y, nextZoom));
        return nextZoom;
      });
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [clampPan]);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (event: MouseEvent) => {
      const dx = event.clientX - dragStartRef.current.x;
      const dy = event.clientY - dragStartRef.current.y;
      setPan(
        clampPan(
          dragStartRef.current.panX + dx,
          dragStartRef.current.panY + dy,
          zoom,
        ),
      );
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, zoom, clampPan]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const handleCopyHex = async (hex: string) => {
    await copyText(hex);
    setCopiedHex(hex);
    window.setTimeout(() => {
      setCopiedHex((current) => (current === hex ? null : current));
    }, 1500);
  };

  const handleCopyFigma = async () => {
    const svg = buildPaletteSvg(item.palette);
    await copyText(svg);
    setCopiedFigma(true);
    window.setTimeout(() => setCopiedFigma(false), 1600);
  };

  const handleCopyContext = async () => {
    await copyText(buildAiContext(item));
    setCopiedContext(true);
    window.setTimeout(() => setCopiedContext(false), 1600);
  };

  const handleCopyCode = async () => {
    await copyText(item.code);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1600);
  };

  const noteText = item.note.trim();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/45 p-4 backdrop-blur-[2px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ref-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#E5E5E2] bg-white shadow-[0_24px_60px_rgba(0,0,0,0.16)]"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label={content.modal.closeLabel}
          className="absolute right-4 top-4 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E5E2] bg-white/95 text-[#525252] shadow-sm backdrop-blur transition-colors hover:border-[#D4D4D0] hover:text-[#111111] cursor-pointer"
        >
          <X className="h-4 w-4 stroke-[1.8]" aria-hidden="true" />
        </button>

        {/* Large preview with zoom & pan */}
        <div
          ref={viewportRef}
          onDoubleClick={resetZoom}
          onMouseDown={(event) => {
            if (zoom <= 1 || event.button !== 0) return;
            event.preventDefault();
            dragStartRef.current = {
              x: event.clientX,
              y: event.clientY,
              panX: pan.x,
              panY: pan.y,
            };
            setIsDragging(true);
          }}
          className={[
            'relative aspect-video w-full overflow-hidden border-b border-[#ECECE8] bg-neutral-100 select-none',
            zoom > 1
              ? isDragging
                ? 'cursor-grabbing'
                : 'cursor-grab'
              : 'cursor-default',
          ].join(' ')}
        >
          <div
            className="h-full w-full"
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
              transformOrigin: 'center center',
              transition: isDragging ? 'none' : 'transform 140ms ease-out',
            }}
          >
            <PreviewArtwork item={item} size="modal" />
          </div>

          {item.type === 'video' && !item.mediaUrl && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-[#111111]/80 px-4 py-2 text-[12px] font-medium text-white shadow-md backdrop-blur-sm">
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>{content.modal.videoPosterLabel}</span>
              </div>
            </div>
          )}

          {/* Compact zoom controls */}
          <div
            onMouseDown={(event) => event.stopPropagation()}
            onDoubleClick={(event) => event.stopPropagation()}
            className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-0.5 rounded-lg border border-white/50 bg-[#111111]/75 p-1 text-white shadow-sm backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => updateZoom(zoom - 0.25)}
              disabled={zoom <= 1}
              aria-label="Уменьшить"
              className="inline-flex h-6 w-6 items-center justify-center rounded transition-colors hover:bg-white/15 disabled:opacity-35 disabled:hover:bg-transparent cursor-pointer disabled:cursor-default"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="min-w-[42px] text-center font-mono text-[11px] tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => updateZoom(zoom + 0.25)}
              disabled={zoom >= 3}
              aria-label="Увеличить"
              className="inline-flex h-6 w-6 items-center justify-center rounded transition-colors hover:bg-white/15 disabled:opacity-35 disabled:hover:bg-transparent cursor-pointer disabled:cursor-default"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            {zoom > 1 && (
              <button
                type="button"
                onClick={resetZoom}
                aria-label="Сбросить масштаб"
                title="Сбросить (100%)"
                className="ml-0.5 inline-flex h-6 w-6 items-center justify-center rounded border-l border-white/20 pl-1 transition-colors hover:bg-white/15 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Details body */}
        <div className="space-y-6 p-6 sm:p-7">
          {/* Title & meta */}
          <div>
            <h2
              id="ref-modal-title"
              className="text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#111111]"
            >
              {item.title}
            </h2>
            <p className="mt-2 font-mono text-[12px] text-[#737373]">
              {content.modal.metaLabels.code}:{' '}
              <span className="text-[#111111]">{item.code}</span>
              <span className="mx-2 text-[#CCCCCC]">·</span>
              {content.modal.metaLabels.category}:{' '}
              <span className="text-[#111111]">{item.categoryLabel}</span>
              <span className="mx-2 text-[#CCCCCC]">·</span>
              {content.modal.metaLabels.niche}:{' '}
              <span className="text-[#111111]">{item.niche}</span>
            </p>
          </div>

          {/* Palette */}
          <div>
            <p className="mb-2.5 text-[12px] font-medium text-[#737373]">
              {content.modal.fields.palette}
            </p>
            <div className="flex flex-wrap items-center gap-3.5">
              <div className="flex flex-wrap items-center gap-2.5">
                {item.palette.slice(0, 6).map((hex, index) => {
                  const isCopied = copiedHex === hex;

                  return (
                    <button
                      key={`${hex}-${index}`}
                      type="button"
                      onClick={() => handleCopyHex(hex)}
                      title={isCopied ? content.modal.copiedFeedback : hex}
                      aria-label={`Скопировать цвет ${hex}`}
                      className="group/swatch relative flex h-8 w-8 items-center justify-center rounded-full border border-black/10 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[#111111] focus:ring-offset-2 cursor-pointer"
                      style={{ backgroundColor: hex }}
                    >
                      {isCopied && (
                        <Check
                          className={[
                            'h-3.5 w-3.5 stroke-[2.5]',
                            isLightHex(hex) ? 'text-[#111111]' : 'text-white',
                          ].join(' ')}
                          aria-hidden="true"
                        />
                      )}
                      <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-[#111111] px-1.5 py-0.5 font-mono text-[10px] font-medium text-white opacity-0 shadow-sm transition-opacity group-hover/swatch:opacity-100">
                        {isCopied ? content.modal.copiedFeedback : hex}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleCopyFigma}
                className={[
                  'inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium transition-colors cursor-pointer',
                  copiedFigma
                    ? 'border-[#111111] bg-[#111111] text-white'
                    : 'border-[#E5E5E2] bg-[#FAFAFA] text-[#404040] hover:border-[#D4D4D0] hover:text-[#111111]',
                ].join(' ')}
              >
                {copiedFigma ? (
                  <>
                    <Check className="h-3.5 w-3.5 stroke-[2.25]" aria-hidden="true" />
                    <span>{content.modal.copiedFeedback}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3 stroke-[1.9]" aria-hidden="true" />
                    <span>{content.modal.sendToFigmaLabel}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Tags */}
          {item.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {item.tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onSelectTag(tag)}
                  className="rounded-full border border-[#E5E5E2] bg-[#FAFAFA] px-2.5 py-1 text-[12px] font-medium text-[#525252] transition-colors hover:border-[#111111] hover:bg-[#111111] hover:text-white cursor-pointer"
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}

          {/* What to take */}
          <div className="rounded-xl border border-[#ECECE8] bg-[#FAFAFA] p-4">
            <p className="text-[12px] font-medium text-[#737373]">
              {content.modal.whatToTakeLabel}
            </p>
            <p
              className={[
                'mt-1.5 text-[14px] leading-[1.6]',
                noteText ? 'text-[#262626]' : 'italic text-[#8C8C88]',
              ].join(' ')}
            >
              {noteText || content.modal.emptyNote}
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleCopyContext}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#111111] bg-[#111111] px-4 text-[13px] font-medium text-white transition-opacity hover:opacity-90 cursor-pointer"
            >
              {copiedContext ? (
                <>
                  <Check className="h-4 w-4 stroke-[2.25]" aria-hidden="true" />
                  <span>{content.modal.copiedFeedback}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 stroke-[1.8]" aria-hidden="true" />
                  <span>{content.modal.copyContextLabel}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E5E5E2] bg-white px-4 text-[13px] font-medium text-[#111111] transition-colors hover:border-[#D4D4D0] hover:bg-[#FAFAFA] cursor-pointer"
            >
              {copiedCode ? (
                <>
                  <Check className="h-4 w-4 stroke-[2.25]" aria-hidden="true" />
                  <span>{content.modal.copiedFeedback}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 stroke-[1.9]" aria-hidden="true" />
                  <span>{content.modal.copyCodeLabel}</span>
                </>
              )}
            </button>

            {item.url && (
              <a
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-lg px-2 text-[13px] font-medium text-[#525252] transition-colors hover:text-[#111111]"
              >
                <span>{content.modal.openUrlLabel}</span>
                <ArrowUpRight className="h-4 w-4 stroke-[1.8]" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 175;
}
