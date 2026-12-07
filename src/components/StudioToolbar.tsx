import { FileCode2, FileDown, Heart, Loader2, PanelLeftClose, PanelLeftOpen } from 'lucide-react';

interface StudioToolbarProps {
  editorOpen: boolean;
  isExportingPdf: boolean;
  isExportingHtml: boolean;
  onToggleEditor: () => void;
  onExportHtml: () => void;
  onGeneratePdf: () => void;
}

export function StudioToolbar({
  editorOpen,
  isExportingPdf,
  isExportingHtml,
  onToggleEditor,
  onExportHtml,
  onGeneratePdf,
}: StudioToolbarProps) {
  return (
    <header className="sticky top-0 z-40 bg-slate-900 text-white border-b border-slate-800 px-4 py-2.5">
      <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-rose-600 flex items-center justify-center shrink-0">
            <Heart className="w-4 h-4 text-white fill-white" />
          </div>
          <span className="font-bold text-sm sm:text-base tracking-tight text-white truncate">
            Birthday Card VEDTECH
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleEditor}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold border border-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
          >
            {editorOpen ? (
              <PanelLeftClose className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <PanelLeftOpen className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="hidden sm:inline">
              {editorOpen ? 'Sembunyikan Editor' : 'Tampilkan Editor'}
            </span>
            <span className="sm:hidden">{editorOpen ? 'Tutup' : 'Edit'}</span>
          </button>

          <button
            type="button"
            onClick={onExportHtml}
            disabled={isExportingHtml}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          >
            {isExportingHtml ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            ) : (
              <FileCode2 className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="hidden md:inline">Export Web (.HTML)</span>
            <span className="md:hidden">.HTML</span>
          </button>

          <button
            type="button"
            onClick={onGeneratePdf}
            disabled={isExportingPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
          >
            {isExportingPdf ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            ) : (
              <FileDown className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{isExportingPdf ? 'Membuat PDF...' : 'Generate PDF'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
