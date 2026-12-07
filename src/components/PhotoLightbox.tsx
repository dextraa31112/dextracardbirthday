import { useEffect } from 'react';
import { X } from 'lucide-react';
import { PhotoItem } from '../types/card';

interface PhotoLightboxProps {
  photo: PhotoItem | null;
  onClose: () => void;
}

export function PhotoLightbox({ photo, onClose }: PhotoLightboxProps) {
  useEffect(() => {
    if (!photo) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [photo, onClose]);

  if (!photo) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={photo.caption || 'Pratinjau foto'}
      className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative bg-white p-3 sm:p-4 pb-6 rounded-xl max-w-xl w-full shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pratinjau foto"
          className="absolute -top-3 -right-3 w-9 h-9 rounded-full bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center shadow-lg cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <img
          src={photo.src}
          alt={photo.caption}
          referrerPolicy="no-referrer"
          className="w-full max-h-[70vh] object-contain rounded-lg bg-slate-100"
        />

        {photo.caption && (
          <p className="mt-4 text-center font-script text-2xl sm:text-3xl text-slate-800">
            {photo.caption}
          </p>
        )}
      </div>
    </div>
  );
}
