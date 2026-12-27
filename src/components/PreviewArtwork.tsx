import type { ReferenceItem } from '../data/references';

interface PreviewArtworkProps {
  item: ReferenceItem;
  size?: 'card' | 'modal';
}

export function PreviewArtwork({ item, size = 'card' }: PreviewArtworkProps) {
  const isModal = size === 'modal';
  const rawBg = item.palette[0] ?? '#F5F5F4';
  const darkBg = isDarkHex(rawBg);

  if (item.mediaUrl) {
    const containerBg = darkBg ? 'bg-neutral-950' : 'bg-neutral-100';

    if (item.type === 'video') {
      return (
        <div className={`flex h-full w-full items-center justify-center ${containerBg}`}>
          <video
            src={item.mediaUrl}
            autoPlay={isModal}
            loop
            muted
            playsInline
            className={[
              'h-full w-full object-contain',
              !isModal
                ? 'transition-transform duration-300 group-hover:scale-[1.02]'
                : '',
            ].join(' ')}
          />
        </div>
      );
    }

    return (
      <div className={`flex h-full w-full items-center justify-center ${containerBg}`}>
        <img
          src={item.mediaUrl}
          alt={item.title}
          loading={isModal ? 'eager' : 'lazy'}
          className={[
            'h-full w-full object-contain',
            !isModal
              ? 'transition-transform duration-300 group-hover:scale-[1.02]'
              : '',
          ].join(' ')}
        />
      </div>
    );
  }

  const bg = rawBg;
  const ink = darkBg ? (item.palette[3] ?? '#FFFFFF') : (item.palette[1] ?? '#111111');
  const accent = item.palette[2] ?? ink;
  const muted = darkBg ? '#A7F3D0' : (item.palette[3] ?? '#737373');
  const border = darkBg ? 'rgba(255,255,255,0.14)' : (item.palette[4] ?? '#E4E4E7');
  const surface = darkBg ? (item.palette[1] ?? '#0B4A26') : (item.palette[5] ?? '#FFFFFF');

  return (
    <div
      className={[
        'relative h-full w-full select-none',
        isModal
          ? 'p-6 sm:p-8'
          : 'p-3.5 transition-transform duration-300 group-hover:scale-[1.02]',
      ].join(' ')}
      style={{ backgroundColor: bg ?? '#F5F5F4' }}
      aria-hidden="true"
    >
      {/* Top chrome */}
      <div className={isModal ? 'mb-6 flex items-center justify-between' : 'mb-3 flex items-center justify-between'}>
        <div className="flex items-center gap-2">
          <span
            className={isModal ? 'h-3 w-3 rounded-full' : 'h-2 w-2 rounded-full'}
            style={{ backgroundColor: accent ?? ink }}
          />
          <span
            className={isModal ? 'h-2.5 w-20 rounded-full opacity-25' : 'h-1.5 w-10 rounded-full opacity-25'}
            style={{ backgroundColor: ink }}
          />
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className={isModal ? 'h-2 w-8 rounded-full opacity-20' : 'h-1.5 w-4 rounded-full opacity-20'}
            style={{ backgroundColor: ink }}
          />
          <span
            className={isModal ? 'h-2 w-8 rounded-full opacity-20' : 'h-1.5 w-4 rounded-full opacity-20'}
            style={{ backgroundColor: ink }}
          />
          {isModal && (
            <span
              className="h-2 w-8 rounded-full opacity-20"
              style={{ backgroundColor: ink }}
            />
          )}
        </div>
      </div>

      {/* Category-specific minimalist composition */}
      {item.category === 'dashboards' && (
        <div className="grid h-[76%] grid-cols-[24%_1fr] gap-2.5">
          <div
            className={['flex flex-col gap-2 rounded-md', isModal ? 'p-3.5' : 'p-2'].join(' ')}
            style={{ backgroundColor: surface ?? '#FFFFFF', border: `1px solid ${border ?? '#E4E4E7'}` }}
          >
            <div className={isModal ? 'h-2.5 w-3/4 rounded-full opacity-65' : 'h-1.5 w-3/4 rounded-full opacity-60'} style={{ backgroundColor: ink }} />
            <div className={isModal ? 'h-2 w-full rounded-full opacity-20' : 'h-1.5 w-full rounded-full opacity-20'} style={{ backgroundColor: muted }} />
            <div className={isModal ? 'h-2 w-2/3 rounded-full opacity-20' : 'h-1.5 w-2/3 rounded-full opacity-20'} style={{ backgroundColor: muted }} />
            {isModal && (
              <>
                <div className="h-2 w-4/5 rounded-full opacity-15" style={{ backgroundColor: muted }} />
                <div className="h-2 w-1/2 rounded-full opacity-15" style={{ backgroundColor: muted }} />
              </>
            )}
          </div>
          <div className="grid grid-rows-[auto_1fr] gap-2.5">
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className={['rounded-md', isModal ? 'p-3' : 'p-1.5'].join(' ')}
                  style={{ backgroundColor: surface ?? '#FFFFFF', border: `1px solid ${border ?? '#E4E4E7'}` }}
                >
                  <div className={isModal ? 'h-1.5 w-1/2 rounded-full opacity-30' : 'h-1 w-1/2 rounded-full opacity-30'} style={{ backgroundColor: ink }} />
                  <div
                    className={isModal ? 'mt-2.5 h-4 w-3/4 rounded-sm' : 'mt-1.5 h-2.5 w-3/4 rounded-sm'}
                    style={{ backgroundColor: idx === 0 ? accent : ink, opacity: idx === 0 ? 0.85 : 0.75 }}
                  />
                </div>
              ))}
            </div>
            <div
              className={['flex items-end rounded-md', isModal ? 'gap-2.5 p-4' : 'gap-1.5 p-2'].join(' ')}
              style={{ backgroundColor: surface ?? '#FFFFFF', border: `1px solid ${border ?? '#E4E4E7'}` }}
            >
              {[38, 62, 48, 82, 56, 74, 92, 66].map((h, i) => (
                <span
                  key={i}
                  className="flex-1 rounded-t-sm"
                  style={{
                    height: `${h}%`,
                    backgroundColor: i === 6 ? accent : ink,
                    opacity: i === 6 ? 0.9 : 0.16,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {item.category === 'blocks' && (
        <div className={['grid h-[76%] grid-cols-3', isModal ? 'gap-4' : 'gap-2'].join(' ')}>
          {[0, 1, 2].map((col) => (
            <div
              key={col}
              className={['flex flex-col justify-between rounded-lg', isModal ? 'p-5' : 'p-2.5'].join(' ')}
              style={{
                backgroundColor: col === 1 ? ink : (surface ?? '#FFFFFF'),
                border: `1px solid ${col === 1 ? ink : (border ?? '#E5E7EB')}`,
              }}
            >
              <div className={isModal ? 'space-y-3' : 'space-y-1.5'}>
                <div
                  className={isModal ? 'h-2 w-1/2 rounded-full' : 'h-1.5 w-1/2 rounded-full'}
                  style={{ backgroundColor: col === 1 ? surface : ink, opacity: 0.7 }}
                />
                <div
                  className={isModal ? 'h-5 w-2/3 rounded-sm' : 'h-3 w-2/3 rounded-sm'}
                  style={{ backgroundColor: col === 1 ? accent : ink, opacity: 0.85 }}
                />
              </div>
              <div className={isModal ? 'space-y-2' : 'space-y-1'}>
                <div
                  className={isModal ? 'h-1.5 w-full rounded-full' : 'h-1 w-full rounded-full'}
                  style={{ backgroundColor: col === 1 ? surface : muted, opacity: 0.25 }}
                />
                <div
                  className={isModal ? 'h-1.5 w-4/5 rounded-full' : 'h-1 w-4/5 rounded-full'}
                  style={{ backgroundColor: col === 1 ? surface : muted, opacity: 0.25 }}
                />
                {isModal && (
                  <div
                    className="h-1.5 w-3/5 rounded-full"
                    style={{ backgroundColor: col === 1 ? surface : muted, opacity: 0.2 }}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {item.category === 'mechanics' && (
        <div className="flex h-[76%] flex-col items-center justify-center gap-5">
          <div
            className={[
              'flex items-end shadow-sm',
              isModal ? 'gap-3.5 rounded-2xl px-6 py-4' : 'gap-2 rounded-xl px-3 py-2',
            ].join(' ')}
            style={{ backgroundColor: surface ?? '#FFFFFF', border: `1px solid ${border ?? '#D1D5DB'}` }}
          >
            {(isModal ? [28, 36, 52, 38, 28] : [16, 20, 30, 22, 16]).map((px, idx) => (
              <span
                key={idx}
                className={isModal ? 'rounded-xl' : 'rounded-lg'}
                style={{
                  width: `${px}px`,
                  height: `${px}px`,
                  backgroundColor: idx === 2 ? accent : ink,
                  opacity: idx === 2 ? 0.95 : 0.18,
                }}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className={isModal ? 'h-1.5 w-20 rounded-full' : 'h-1 w-12 rounded-full'} style={{ backgroundColor: accent, opacity: 0.55 }} />
            <span className={isModal ? 'h-1.5 w-10 rounded-full' : 'h-1 w-6 rounded-full'} style={{ backgroundColor: ink, opacity: 0.2 }} />
          </div>
        </div>
      )}

      {item.category === 'interfaces' && (
        <div className="flex h-[76%] items-center justify-center">
          <div
            className={['shadow-sm', isModal ? 'w-[76%] rounded-xl p-5' : 'w-[82%] rounded-lg p-2.5'].join(' ')}
            style={{ backgroundColor: surface ?? '#FFFFFF', border: `1px solid ${border ?? '#E2E8F0'}` }}
          >
            <div
              className={['flex items-center gap-2', isModal ? 'pb-3.5 mb-3.5' : 'pb-2 mb-2'].join(' ')}
              style={{ borderBottom: `1px solid ${border ?? '#E2E8F0'}` }}
            >
              <span className={isModal ? 'h-3.5 w-3.5 rounded' : 'h-2.5 w-2.5 rounded-sm'} style={{ backgroundColor: accent }} />
              <span className={isModal ? 'h-2 w-40 rounded-full opacity-35' : 'h-1.5 w-24 rounded-full opacity-35'} style={{ backgroundColor: ink }} />
            </div>
            <div className={isModal ? 'space-y-2.5' : 'space-y-1.5'}>
              {[0, 1, 2].map((row) => (
                <div
                  key={row}
                  className={['flex items-center justify-between rounded-md', isModal ? 'px-3 py-2' : 'px-1.5 py-1'].join(' ')}
                  style={{ backgroundColor: row === 0 ? `${accent}18` : 'transparent' }}
                >
                  <span className={isModal ? 'h-2 w-36 rounded-full opacity-60' : 'h-1.5 w-20 rounded-full opacity-60'} style={{ backgroundColor: ink }} />
                  <span className={isModal ? 'h-2 w-12 rounded-full opacity-25' : 'h-1.5 w-6 rounded-full opacity-25'} style={{ backgroundColor: muted }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {(item.category === 'landings' || item.category === 'websites') && (
        <div className={['grid h-[76%] grid-cols-[1.15fr_0.85fr] items-center', isModal ? 'gap-6' : 'gap-3'].join(' ')}>
          <div className={isModal ? 'space-y-4' : 'space-y-2'}>
            <span
              className={isModal ? 'inline-block h-2 w-16 rounded-full' : 'inline-block h-1.5 w-10 rounded-full'}
              style={{ backgroundColor: accent }}
            />
            <div className={isModal ? 'space-y-2.5' : 'space-y-1.5'}>
              <div className={isModal ? 'h-6 w-11/12 rounded-sm' : 'h-3.5 w-11/12 rounded-sm'} style={{ backgroundColor: ink }} />
              <div className={isModal ? 'h-6 w-3/4 rounded-sm opacity-85' : 'h-3.5 w-3/4 rounded-sm opacity-85'} style={{ backgroundColor: ink }} />
            </div>
            <div className={isModal ? 'space-y-2 pt-1' : 'space-y-1 pt-0.5'}>
              <div className={isModal ? 'h-2 w-full rounded-full opacity-25' : 'h-1.5 w-full rounded-full opacity-25'} style={{ backgroundColor: ink }} />
              <div className={isModal ? 'h-2 w-4/5 rounded-full opacity-20' : 'h-1.5 w-4/5 rounded-full opacity-20'} style={{ backgroundColor: ink }} />
            </div>
          </div>
          <div
            className={['flex h-full flex-col justify-between rounded-lg', isModal ? 'p-4' : 'p-2'].join(' ')}
            style={{ backgroundColor: surface ?? '#FFFFFF', border: `1px solid ${border ?? '#E4E4E7'}` }}
          >
            <div className="h-3/5 w-full rounded-md opacity-85" style={{ backgroundColor: accent }} />
            <div className={isModal ? 'space-y-2' : 'space-y-1'}>
              <div className={isModal ? 'h-2 w-2/3 rounded-full opacity-40' : 'h-1.5 w-2/3 rounded-full opacity-40'} style={{ backgroundColor: ink }} />
              <div className={isModal ? 'h-1.5 w-1/2 rounded-full opacity-20' : 'h-1 w-1/2 rounded-full opacity-20'} style={{ backgroundColor: muted }} />
            </div>
          </div>
        </div>
      )}

      {/* Subtle palette strip bottom-left (card view only) */}
      {!isModal && (
        <div className="absolute bottom-2 left-2.5 flex items-center gap-0.5 opacity-80">
          {item.palette.slice(0, 5).map((hex, idx) => (
            <span
              key={`${hex}-${idx}`}
              className="h-1.5 w-3 first:rounded-l-full last:rounded-r-full"
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function isDarkHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 < 110;
}
