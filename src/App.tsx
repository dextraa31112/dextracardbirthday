import { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { CardPreview } from './components/CardPreview';
import { EditorSidebar } from './components/EditorSidebar';
import { PhotoLightbox } from './components/PhotoLightbox';
import { StudioToolbar } from './components/StudioToolbar';
import {
  CardData,
  DEFAULT_CARD_DATA,
  DEFAULT_PHOTOS,
  PhotoItem,
  THEME_CONFIGS,
} from './types/card';
import {
  exportStandaloneHtml,
  generateCardPdf,
  readFileAsDataUrl,
  resizeImageFileToDataUrl,
} from './utils/exporters';
import { MusicBoxPlayer } from './utils/musicBox';

const STORAGE_KEY = 'birthday_card_studio_draft_v1';

function loadSavedCardData(): CardData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CARD_DATA;
    const parsed = JSON.parse(raw) as Partial<CardData>;
    const recipient =
      parsed.recipient === 'Clarissa Sayang' ? DEFAULT_CARD_DATA.recipient : parsed.recipient;
    const sender = parsed.sender === 'Dextra' ? DEFAULT_CARD_DATA.sender : parsed.sender;
    return {
      ...DEFAULT_CARD_DATA,
      ...parsed,
      ...(recipient !== undefined ? { recipient } : {}),
      ...(sender !== undefined ? { sender } : {}),
      photos:
        Array.isArray(parsed.photos) && parsed.photos.length === 3
          ? parsed.photos.map((p, idx) => ({
              ...DEFAULT_PHOTOS[idx],
              ...p,
            }))
          : DEFAULT_PHOTOS,
    };
  } catch {
    return DEFAULT_CARD_DATA;
  }
}

export default function App() {
  const [data, setData] = useState<CardData>(loadSavedCardData);
  const [editorOpen, setEditorOpen] = useState(true);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [giftRevealed, setGiftRevealed] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoItem | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isExportingHtml, setIsExportingHtml] = useState(false);
  const [notice, setNotice] = useState<{ text: string; tone: 'success' | 'error' } | null>(null);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const musicBoxRef = useRef<MusicBoxPlayer | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = useCallback((text: string, tone: 'success' | 'error' = 'success') => {
    setNotice({ text, tone });
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
    }, 3600);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota exceeded if user uploads large custom audio
    }
  }, [data]);

  useEffect(() => {
    musicBoxRef.current = new MusicBoxPlayer();
    return () => {
      musicBoxRef.current?.dispose();
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const stopAllMusic = useCallback(() => {
    musicBoxRef.current?.stop();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlayingMusic(false);
  }, []);

  const handleToggleMusic = useCallback(() => {
    if (isPlayingMusic) {
      musicBoxRef.current?.stop();
      audioRef.current?.pause();
      setIsPlayingMusic(false);
      return;
    }

    if (data.customAudioDataUrl && audioRef.current) {
      musicBoxRef.current?.stop();
      void audioRef.current.play().catch(() => {
        showNotice('Browser menahan pemutaran audio otomatis. Coba klik sekali lagi.', 'error');
      });
      setIsPlayingMusic(true);
    } else {
      audioRef.current?.pause();
      musicBoxRef.current?.start();
      setIsPlayingMusic(true);
    }
  }, [data.customAudioDataUrl, isPlayingMusic, showNotice]);

  const handleUpdateField = useCallback(
    <K extends keyof CardData>(key: K, value: CardData[K]) => {
      setData((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handlePhotoUpload = useCallback(
    async (photoId: 1 | 2 | 3, file: File) => {
      try {
        const resizedDataUrl = await resizeImageFileToDataUrl(file);
        setData((prev) => ({
          ...prev,
          photos: prev.photos.map((p) => (p.id === photoId ? { ...p, src: resizedDataUrl } : p)),
        }));
        showNotice(`Foto #${photoId} berhasil diperbarui.`);
      } catch {
        showNotice('Gagal memuat file gambar. Pastikan format JPG/PNG valid.', 'error');
      }
    },
    [showNotice]
  );

  const handlePhotoCaptionChange = useCallback((photoId: 1 | 2 | 3, caption: string) => {
    setData((prev) => ({
      ...prev,
      photos: prev.photos.map((p) => (p.id === photoId ? { ...p, caption } : p)),
    }));
  }, []);

  const handleResetPhoto = useCallback((photoId: 1 | 2 | 3) => {
    setData((prev) => ({
      ...prev,
      photos: prev.photos.map((p) => (p.id === photoId ? { ...p, src: p.defaultSrc } : p)),
    }));
  }, []);

  const handleAudioUpload = useCallback(
    async (file: File) => {
      try {
        const dataUrl = await readFileAsDataUrl(file);
        stopAllMusic();
        setData((prev) => ({
          ...prev,
          customAudioName: file.name,
          customAudioDataUrl: dataUrl,
        }));
        showNotice(`Lagu "${file.name}" siap diputar.`);
      } catch {
        showNotice('Gagal membaca file audio.', 'error');
      }
    },
    [showNotice, stopAllMusic]
  );

  const handleClearAudio = useCallback(() => {
    stopAllMusic();
    setData((prev) => ({
      ...prev,
      customAudioName: null,
      customAudioDataUrl: null,
    }));
    showNotice('Kembali ke melodi kotak musik bawaan.');
  }, [showNotice, stopAllMusic]);

  const handleResetAll = useCallback(() => {
    stopAllMusic();
    setGiftRevealed(false);
    setData(DEFAULT_CARD_DATA);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    showNotice('Kartu dikembalikan ke template awal.');
  }, [showNotice, stopAllMusic]);

  const handleRevealGift = useCallback(() => {
    setGiftRevealed(true);
    const theme = THEME_CONFIGS[data.theme];
    void confetti({
      particleCount: 95,
      spread: 72,
      origin: { y: 0.65 },
      colors: theme.confettiColors,
    });
  }, [data.theme]);

  const handleGeneratePdf = useCallback(async () => {
    if (!cardRef.current || isExportingPdf) return;
    setIsExportingPdf(true);

    try {
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );
      const theme = THEME_CONFIGS[data.theme];
      await generateCardPdf(cardRef.current, data.recipient, theme.pageBg);
      showNotice('File PDF berhasil dibuat dan diunduh.');
    } catch {
      showNotice('Terjadi kendala saat membuat PDF. Coba lagi sebentar.', 'error');
    } finally {
      setIsExportingPdf(false);
    }
  }, [data.recipient, data.theme, isExportingPdf, showNotice]);

  const handleExportHtml = useCallback(async () => {
    if (isExportingHtml) return;
    setIsExportingHtml(true);
    try {
      await exportStandaloneHtml(data);
      showNotice('File web interaktif (.HTML) berhasil diunduh.');
    } catch {
      showNotice('Gagal mengekspor file HTML.', 'error');
    } finally {
      setIsExportingHtml(false);
    }
  }, [data, isExportingHtml, showNotice]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900">
      <StudioToolbar
        editorOpen={editorOpen}
        isExportingPdf={isExportingPdf}
        isExportingHtml={isExportingHtml}
        onToggleEditor={() => setEditorOpen((prev) => !prev)}
        onExportHtml={handleExportHtml}
        onGeneratePdf={handleGeneratePdf}
      />

      <div className="flex-1 flex flex-col lg:flex-row max-w-[1600px] w-full mx-auto">
        {editorOpen && (
          <EditorSidebar
            data={data}
            onUpdateField={handleUpdateField}
            onPhotoUpload={handlePhotoUpload}
            onPhotoCaptionChange={handlePhotoCaptionChange}
            onResetPhoto={handleResetPhoto}
            onAudioUpload={handleAudioUpload}
            onClearAudio={handleClearAudio}
            onResetAll={handleResetAll}
          />
        )}

        <main className="flex-1 min-w-0 flex flex-col">
          <CardPreview
            data={data}
            cardRef={cardRef}
            isPlayingMusic={isPlayingMusic}
            giftRevealed={giftRevealed}
            isExportingPdf={isExportingPdf}
            onToggleMusic={handleToggleMusic}
            onRevealGift={handleRevealGift}
            onSelectPhoto={setSelectedPhoto}
          />
        </main>
      </div>

      {data.customAudioDataUrl && (
        <audio
          ref={audioRef}
          src={data.customAudioDataUrl}
          loop
          onEnded={() => setIsPlayingMusic(false)}
        />
      )}

      <PhotoLightbox photo={selectedPhoto} onClose={() => setSelectedPhoto(null)} />

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl text-xs font-semibold shadow-lg border ${
            notice.tone === 'error'
              ? 'bg-rose-950 text-rose-50 border-rose-800'
              : 'bg-slate-900 text-white border-slate-700'
          }`}
        >
          {notice.text}
        </div>
      )}
    </div>
  );
}
