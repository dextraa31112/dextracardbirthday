import { ChangeEvent, useState } from 'react';
import {
  ImagePlus,
  Music,
  Palette,
  PenLine,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { CardData, THEME_CONFIGS, ThemeId } from '../types/card';

type EditorTab = 'teks' | 'foto' | 'tema';

interface EditorSidebarProps {
  data: CardData;
  onUpdateField: <K extends keyof CardData>(key: K, value: CardData[K]) => void;
  onPhotoUpload: (photoId: 1 | 2 | 3, file: File) => void;
  onPhotoCaptionChange: (photoId: 1 | 2 | 3, caption: string) => void;
  onResetPhoto: (photoId: 1 | 2 | 3) => void;
  onAudioUpload: (file: File) => void;
  onClearAudio: () => void;
  onResetAll: () => void;
}

export function EditorSidebar({
  data,
  onUpdateField,
  onPhotoUpload,
  onPhotoCaptionChange,
  onResetPhoto,
  onAudioUpload,
  onClearAudio,
  onResetAll,
}: EditorSidebarProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('teks');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleFilePhoto = (photoId: 1 | 2 | 3) => (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onPhotoUpload(photoId, file);
    }
    e.target.value = '';
  };

  const handleFileAudio = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onAudioUpload(file);
    }
    e.target.value = '';
  };

  return (
    <aside className="w-full lg:w-[400px] xl:w-[430px] bg-white border-b lg:border-b-0 lg:border-r border-slate-200 shrink-0 flex flex-col lg:h-[calc(100vh-53px)] lg:sticky lg:top-[53px]">
      <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50 p-1.5 gap-1 shrink-0">
        <button
          type="button"
          onClick={() => setActiveTab('teks')}
          className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'teks'
              ? 'bg-white text-rose-600 shadow-sm font-bold'
              : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
          }`}
        >
          <PenLine className="w-3.5 h-3.5 shrink-0" />
          <span>1. Ucapan</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('foto')}
          className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'foto'
              ? 'bg-white text-rose-600 shadow-sm font-bold'
              : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
          }`}
        >
          <ImagePlus className="w-3.5 h-3.5 shrink-0" />
          <span>2. Foto</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('tema')}
          className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'tema'
              ? 'bg-white text-rose-600 shadow-sm font-bold'
              : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
          }`}
        >
          <Palette className="w-3.5 h-3.5 shrink-0" />
          <span>3. Tema &amp; Lagu</span>
        </button>
      </div>

      <div className="p-4 sm:p-5 overflow-y-auto studio-scroll flex-1 space-y-5">
        {activeTab === 'teks' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="inp-recipient"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Nama Pacar / Panggilan
                </label>
                <input
                  id="inp-recipient"
                  type="text"
                  value={data.recipient}
                  onChange={(e) => onUpdateField('recipient', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label
                  htmlFor="inp-sender"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Dari (Nama Kamu)
                </label>
                <input
                  id="inp-sender"
                  type="text"
                  value={data.sender}
                  onChange={(e) => onUpdateField('sender', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="inp-date"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Tanggal / Momen Spesial
              </label>
              <input
                id="inp-date"
                type="text"
                value={data.date}
                onChange={(e) => onUpdateField('date', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label
                htmlFor="inp-headline"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Judul Utama Ucapan
              </label>
              <input
                id="inp-headline"
                type="text"
                value={data.headline}
                onChange={(e) => onUpdateField('headline', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label
                htmlFor="inp-subtitle"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Kutipan Pembuka Singkat
              </label>
              <input
                id="inp-subtitle"
                type="text"
                value={data.subtitle}
                onChange={(e) => onUpdateField('subtitle', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label
                htmlFor="inp-letter"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Isi Surat Ucapan Romantis
              </label>
              <textarea
                id="inp-letter"
                rows={6}
                value={data.letter}
                onChange={(e) => onUpdateField('letter', e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 leading-relaxed focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label
                htmlFor="inp-wish"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Pesan Kejutan (Muncul saat tombol Kado diklik &amp; di PDF)
              </label>
              <textarea
                id="inp-wish"
                rows={2}
                value={data.wish}
                onChange={(e) => onUpdateField('wish', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>
        )}

        {activeTab === 'foto' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 border border-slate-200 rounded-xl p-3">
              Unggah foto langsung dari galeri HP atau laptop. Foto otomatis dikompres agar ringan
              disimpan, ikut terbuka di ekspor HTML mandiri, dan tercetak saat Generate PDF.
            </p>

            {data.photos.map((photo) => {
              const isCustom = photo.src !== photo.defaultSrc;
              return (
                <div
                  key={photo.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800">
                      Foto Kenangan #{photo.id}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isCustom && (
                        <button
                          type="button"
                          onClick={() => onResetPhoto(photo.id)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-[11px] font-medium transition-colors cursor-pointer"
                          title="Kembalikan foto bawaan"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Bawaan</span>
                        </button>
                      )}
                      <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold transition-colors">
                        <Upload className="w-3 h-3" />
                        <span>Pilih Foto</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleFilePhoto(photo.id)}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <img
                      src={photo.src}
                      alt={photo.caption}
                      referrerPolicy="no-referrer"
                      className="w-16 h-12 object-cover rounded-lg border border-slate-200 shrink-0 bg-white"
                    />
                    <input
                      type="text"
                      value={photo.caption}
                      onChange={(e) => onPhotoCaptionChange(photo.id, e.target.value)}
                      placeholder={`Caption foto ${photo.id}...`}
                      className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'tema' && (
          <div className="space-y-6">
            <div>
              <span className="block text-xs font-bold text-slate-700 mb-2.5">
                Pilih Nuansa Warna Kartu
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {(Object.keys(THEME_CONFIGS) as ThemeId[]).map((themeId) => {
                  const cfg = THEME_CONFIGS[themeId];
                  const selected = data.theme === themeId;
                  return (
                    <button
                      key={themeId}
                      type="button"
                      onClick={() => onUpdateField('theme', themeId)}
                      style={{
                        backgroundColor: cfg.pageBg,
                        borderColor: selected ? cfg.accent : cfg.borderColor,
                        color: cfg.textMain,
                      }}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                        selected ? 'shadow-sm scale-[1.01]' : 'opacity-90 hover:opacity-100'
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-full shrink-0 border border-black/10"
                        style={{ backgroundColor: cfg.accent }}
                      />
                      <div className="min-w-0">
                        <span className="block text-xs font-bold truncate">{cfg.name}</span>
                        <span
                          className="block text-[11px] truncate opacity-80"
                          style={{ color: cfg.textMuted }}
                        >
                          {cfg.description}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <span className="block text-xs font-bold text-slate-800">Pengaturan Musik Latar</span>
              <p className="text-xs text-slate-500 leading-relaxed">
                Secara bawaan menggunakan melodi kotak musik <em>Happy Birthday</em>. Kamu juga
                bisa mengunggah file lagu MP3 atau WAV dari perangkatmu:
              </p>

              <div className="flex items-center gap-2">
                <label className="cursor-pointer flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors">
                  <Music className="w-4 h-4 text-rose-600 shrink-0" />
                  <span className="truncate">
                    {data.customAudioName ? data.customAudioName : 'Unggah Lagu Sendiri (.MP3)'}
                  </span>
                  <input
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={handleFileAudio}
                  />
                </label>

                {data.customAudioDataUrl && (
                  <button
                    type="button"
                    onClick={onClearAudio}
                    className="p-2.5 rounded-xl border border-slate-300 bg-white hover:bg-rose-50 hover:text-rose-600 text-slate-600 transition-colors cursor-pointer"
                    title="Hapus lagu unggahan dan kembali ke kotak musik"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <span className="block text-xs font-bold text-slate-800">Tampilan Bagian Kartu</span>

              <label className="flex items-center justify-between gap-3 py-1.5 cursor-pointer">
                <span className="text-xs font-medium text-slate-700">
                  Tampilkan Galeri Foto Polaroid
                </span>
                <input
                  type="checkbox"
                  checked={data.showGallery}
                  onChange={(e) => onUpdateField('showGallery', e.target.checked)}
                  className="w-4 h-4 accent-rose-600 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 py-1.5 cursor-pointer">
                <span className="text-xs font-medium text-slate-700">
                  Tampilkan Pemutar Musik di Kartu
                </span>
                <input
                  type="checkbox"
                  checked={data.showMusicBar}
                  onChange={(e) => onUpdateField('showMusicBar', e.target.checked)}
                  className="w-4 h-4 accent-rose-600 rounded cursor-pointer"
                />
              </label>
            </div>

            <div className="pt-4 border-t border-slate-200">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset ke Template Awal</span>
                </button>
              ) : (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-2.5">
                  <p className="text-xs font-medium text-rose-900">
                    Kembalikan semua teks, foto, dan tema ke contoh awal?
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetAll();
                        setConfirmReset(false);
                      }}
                      className="flex-1 py-1.5 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      Ya, Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="flex-1 py-1.5 px-3 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
