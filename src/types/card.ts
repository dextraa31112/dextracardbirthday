export type ThemeId = 'rose' | 'midnight' | 'sunset' | 'lavender';

export interface PhotoItem {
  id: 1 | 2 | 3;
  src: string;
  defaultSrc: string;
  caption: string;
  tiltDeg: number;
}

export interface CardData {
  recipient: string;
  sender: string;
  date: string;
  headline: string;
  subtitle: string;
  letter: string;
  wish: string;
  theme: ThemeId;
  photos: PhotoItem[];
  showGallery: boolean;
  showMusicBar: boolean;
  customAudioName: string | null;
  customAudioDataUrl: string | null;
}

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  description: string;
  className: string;
  pageBg: string;
  surfaceBg: string;
  softBg: string;
  textMain: string;
  textMuted: string;
  accent: string;
  accentHover: string;
  borderColor: string;
  confettiColors: string[];
  isDark: boolean;
}

export const THEME_CONFIGS: Record<ThemeId, ThemeConfig> = {
  rose: {
    id: 'rose',
    name: 'Romantic Rose',
    description: 'Hangat, lembut & klasik',
    className: 'card-theme-rose',
    pageBg: '#fff1f2',
    surfaceBg: '#ffffff',
    softBg: '#ffe4e6',
    textMain: '#1e1b4b',
    textMuted: '#64748b',
    accent: '#e11d48',
    accentHover: '#be123c',
    borderColor: '#fecdd3',
    confettiColors: ['#e11d48', '#fb7185', '#fda4af', '#fef08a'],
    isDark: false,
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight Gold',
    description: 'Elegan malam & kilau emas',
    className: 'card-theme-midnight',
    pageBg: '#0f172a',
    surfaceBg: '#1e293b',
    softBg: '#172554',
    textMain: '#f8fafc',
    textMuted: '#cbd5e1',
    accent: '#f59e0b',
    accentHover: '#d97706',
    borderColor: '#334155',
    confettiColors: ['#f59e0b', '#fbbf24', '#fef08a', '#93c5fd'],
    isDark: true,
  },
  sunset: {
    id: 'sunset',
    name: 'Warm Sunset',
    description: 'Cerah senja & penuh energi',
    className: 'card-theme-sunset',
    pageBg: '#fff7ed',
    surfaceBg: '#ffffff',
    softBg: '#ffedd5',
    textMain: '#431407',
    textMuted: '#78716c',
    accent: '#ea580c',
    accentHover: '#c2410c',
    borderColor: '#fed7aa',
    confettiColors: ['#ea580c', '#fb923c', '#fde047', '#f43f5e'],
    isDark: false,
  },
  lavender: {
    id: 'lavender',
    name: 'Lavender Dream',
    description: 'Puitis, tenang & manis',
    className: 'card-theme-lavender',
    pageBg: '#f5f3ff',
    surfaceBg: '#ffffff',
    softBg: '#ede9fe',
    textMain: '#2e1065',
    textMuted: '#6b7280',
    accent: '#7c3aed',
    accentHover: '#6d28d9',
    borderColor: '#ddd6fe',
    confettiColors: ['#7c3aed', '#a78bfa', '#f472b6', '#fde68a'],
    isDark: false,
  },
};

export const DEFAULT_PHOTOS: PhotoItem[] = [
  {
    id: 1,
    src: '/src/assets/images/polaroid_memory_walk_1796651793910.jpg',
    defaultSrc: '/src/assets/images/polaroid_memory_walk_1796651793910.jpg',
    caption: 'Pertama Kali Kita Jalan Bareng',
    tiltDeg: -2.2,
  },
  {
    id: 2,
    src: '/src/assets/images/polaroid_memory_picnic_1796651793463.jpg',
    defaultSrc: '/src/assets/images/polaroid_memory_picnic_1796651793463.jpg',
    caption: 'Momen Favorit Tanpa Rencana',
    tiltDeg: 1.8,
  },
  {
    id: 3,
    src: '/src/assets/images/polaroid_memory_cake_1796651792382.jpg',
    defaultSrc: '/src/assets/images/polaroid_memory_cake_1796651792382.jpg',
    caption: 'Perayaan Kecil yang Selalu Kurindu',
    tiltDeg: -1.4,
  },
];

export const DEFAULT_CARD_DATA: CardData = {
  recipient: 'Clarissa Sayang',
  sender: 'Dextra',
  date: '14 Desember 2026 · Happy 22nd Birthday',
  headline: 'Selamat Ulang Tahun, Semestaku!',
  subtitle: 'Terima kasih sudah menjadi alasan paling indah di balik senyumku setiap hari.',
  letter:
    'Selamat ulang tahun untuk orang paling spesial di hidupku. Di hari bahagiamu ini, aku berdoa semoga semua impian yang sedang kamu perjuangkan satu per satu terwujud dengan indah.\n\nTerima kasih sudah selalu sabar, mendukungku di saat sulit, dan merayakan setiap hal kecil bersamaku. Semoga tahun ini membawa lebih banyak tawa, kesehatan, dan petualangan baru untuk kita berdua. Aku sayang kamu, hari ini dan seterusnya.',
  wish: 'Kupon Makan Malam Romantis & Jalan-Jalan Akhir Pekan Bebas Pilih Tempat!',
  theme: 'rose',
  photos: DEFAULT_PHOTOS,
  showGallery: true,
  showMusicBar: true,
  customAudioName: null,
  customAudioDataUrl: null,
};
