import { RefObject, useState } from 'react';
import { Gift, ImageOff, Pause, Play } from 'lucide-react';
import { CardData, PhotoItem, THEME_CONFIGS } from '../types/card';

interface CardPreviewProps {
  data: CardData;
  cardRef: RefObject<HTMLDivElement | null>;
  isPlayingMusic: boolean;
  giftRevealed: boolean;
  isExportingPdf: boolean;
  onToggleMusic: () => void;
  onRevealGift: () => void;
  onSelectPhoto: (photo: PhotoItem) => void;
}

export function CardPreview({
  data,
  cardRef,
  isPlayingMusic,
  giftRevealed,
  isExportingPdf,
  onToggleMusic,
  onRevealGift,
  onSelectPhoto,
}: CardPreviewProps) {
  const theme = THEME_CONFIGS[data.theme];
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  const paragraphs = data.letter
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const showWishBox = giftRevealed || isExportingPdf;

  return (
    <div
      className={`${theme.className} theme-card-page w-full min-h-full py-6 sm:py-10 px-4 sm:px-8 flex justify-center items-start`}
    >
      <article
        ref={cardRef}
        id="card-printable-area"
        className="theme-card-surface w-full max-w-[780px] rounded-3xl border shadow-xl px-6 py-8 sm:px-11 sm:py-11"
      >
        {data.showMusicBar && (
          <div
            data-pdf-ignore="true"
            className="theme-card-soft border rounded-2xl px-3.5 py-2.5 mb-8 flex items-center justify-between gap-3"
          >
            <button
              type="button"
              onClick={onToggleMusic}
              className="theme-card-accent-bg inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isPlayingMusic ? (
                <Pause className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
              <span>{isPlayingMusic ? 'Jeda Musik' : 'Putar Musik'}</span>
            </button>

            <div className="flex-1 min-w-0">
              <span className="block text-xs font-semibold truncate">
                {data.customAudioName ? data.customAudioName : 'Kotak Musik: Happy Birthday'}
              </span>
            </div>

            <div
              className={`flex items-end gap-1 h-4 shrink-0 ${
                isPlayingMusic ? 'eq-playing' : 'eq-paused'
              }`}
              aria-hidden="true"
            >
              <span
                className="eq-bar eq-bar-1 w-[3px] rounded-full"
                style={{ backgroundColor: theme.accent }}
              />
              <span
                className="eq-bar eq-bar-2 w-[3px] rounded-full"
                style={{ backgroundColor: theme.accent }}
              />
              <span
                className="eq-bar eq-bar-3 w-[3px] rounded-full"
                style={{ backgroundColor: theme.accent }}
              />
            </div>
          </div>
        )}

        <header className="text-center mb-9">
          {data.date && (
            <p className="theme-card-muted-text text-xs sm:text-sm font-medium mb-3">
              {data.date}
            </p>
          )}

          <p className="font-script theme-card-accent-text text-3xl sm:text-4xl mb-2">
            Untuk {data.recipient || 'Kamu'},
          </p>

          <h1 className="font-serif-display text-3xl sm:text-4xl md:text-[42px] font-bold leading-tight tracking-tight mb-3.5 [text-wrap:balance]">
            {data.headline || 'Selamat Ulang Tahun!'}
          </h1>

          {data.subtitle && (
            <p className="theme-card-muted-text text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
              {data.subtitle}
            </p>
          )}
        </header>

        {data.showGallery && (
          <section
            aria-label="Galeri Foto Kenangan"
            className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-5 my-8 sm:my-10 max-w-[300px] sm:max-w-none mx-auto"
          >
            {data.photos.map((photo) => {
              const hasFailed = failedImages[photo.id];
              return (
                <figure
                  key={photo.id}
                  onClick={() => !hasFailed && onSelectPhoto(photo)}
                  style={{ transform: `rotate(${photo.tiltDeg}deg)` }}
                  className="polaroid-frame cursor-pointer"
                >
                  {!hasFailed ? (
                    <img
                      src={photo.src}
                      alt={photo.caption || `Foto kenangan ${photo.id}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [photo.id]: true }))
                      }
                      className="w-full aspect-[4/3] object-cover rounded-[3px] block bg-slate-100"
                    />
                  ) : (
                    <div className="w-full aspect-[4/3] rounded-[3px] bg-slate-100 flex flex-col items-center justify-center gap-1.5 text-slate-400">
                      <ImageOff className="w-5 h-5" />
                      <span className="text-[11px] font-medium">Foto belum tersedia</span>
                    </div>
                  )}

                  <figcaption className="mt-2.5 text-center font-script text-xl leading-snug text-slate-800 px-1">
                    {photo.caption}
                  </figcaption>
                </figure>
              );
            })}
          </section>
        )}

        <section className="pt-7 border-t theme-card-border mb-8">
          <div className="space-y-4 text-[15px] sm:text-base leading-[1.8]">
            {paragraphs.length > 0 ? (
              paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
            ) : (
              <p className="theme-card-muted-text italic">
                Tulis surat ucapanmu di panel editor sebelah kiri...
              </p>
            )}
          </div>

          <div className="mt-7 text-right">
            <p className="theme-card-muted-text text-xs sm:text-sm">Dengan penuh kasih,</p>
            <p className="font-script theme-card-accent-text text-3xl sm:text-4xl mt-0.5">
              {data.sender || 'Pengirim'}
            </p>
          </div>
        </section>

        <section className="pt-7 border-t theme-card-border text-center">
          {!isExportingPdf && (
            <button
              type="button"
              data-pdf-ignore="true"
              onClick={onRevealGift}
              className="theme-card-accent-bg inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold shadow-sm transition-transform active:scale-[0.98] cursor-pointer"
            >
              <Gift className="w-4 h-4 shrink-0" />
              <span>{giftRevealed ? 'Rayakan Lagi!' : 'Buka Kado Kejutan'}</span>
            </button>
          )}

          {showWishBox && (
            <div
              className={`theme-card-soft border rounded-2xl px-5 py-5 text-center ${
                !isExportingPdf ? 'mt-5' : ''
              }`}
            >
              <p className="theme-card-accent-text text-xs font-bold mb-1.5">
                Kejutan Spesial Untukmu
              </p>
              <p className="text-sm sm:text-base font-semibold leading-relaxed">
                {data.wish || 'Selamat menikmati hari spesialmu!'}
              </p>
            </div>
          )}
        </section>

        <footer className="mt-8 pt-4 text-center theme-card-muted-text text-xs">
          Dibuat khusus untuk {data.recipient || 'Kamu'}
          {data.date ? ` · ${data.date}` : ''}
        </footer>
      </article>
    </div>
  );
}
