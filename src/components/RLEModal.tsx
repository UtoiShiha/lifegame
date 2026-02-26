import { useState, useRef, useEffect } from 'react';

interface RLEModalProps {
  open: boolean;
  rleExport: string;
  onImport: (rle: string) => void;
  onClose: () => void;
}

export function RLEModal({ open, rleExport, onImport, onClose }: RLEModalProps) {
  const [tab, setTab] = useState<'import' | 'export'>('import');
  const [importText, setImportText] = useState('');
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      setImportText('');
      setCopied(false);
    }
  }, [open]);

  if (!open) return null;

  const handleImport = () => {
    if (importText.trim()) {
      onImport(importText.trim());
      onClose();
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rleExport);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback: select text
      textareaRef.current?.select();
    }
  };

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div className="relative w-full max-w-md rounded-2xl p-6
                      backdrop-blur-2xl bg-[var(--surface)] border border-[var(--surface-border)]
                      shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[var(--text)] text-base font-semibold">RLE Pattern</h2>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-full
                       text-[var(--text-secondary)] hover:bg-[var(--surface-border)]
                       active:scale-95 transition-all duration-150"
            aria-label="Close"
          >
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-4 p-1 rounded-xl bg-[var(--surface-border)]">
          <button
            onClick={() => setTab('import')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all
                       ${tab === 'import'
                         ? 'bg-[var(--surface)] text-[var(--text)] shadow-sm'
                         : 'text-[var(--text-secondary)]'}`}
          >
            Import
          </button>
          <button
            onClick={() => setTab('export')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all
                       ${tab === 'export'
                         ? 'bg-[var(--surface)] text-[var(--text)] shadow-sm'
                         : 'text-[var(--text-secondary)]'}`}
          >
            Export
          </button>
        </div>

        {tab === 'import' ? (
          <>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="Paste RLE pattern here..."
              className="w-full h-32 p-3 rounded-xl text-xs font-mono
                         bg-[var(--bg)] text-[var(--text)] border border-[var(--surface-border)]
                         resize-none outline-none focus:border-[var(--accent)]
                         placeholder:text-[var(--text-secondary)]"
            />
            <button
              onClick={handleImport}
              disabled={!importText.trim()}
              className="mt-3 w-full py-2 rounded-xl text-sm font-medium
                         bg-[var(--accent)] text-white disabled:opacity-40
                         active:scale-[0.98] transition-all duration-150"
            >
              Import Pattern
            </button>
          </>
        ) : (
          <>
            <textarea
              ref={textareaRef}
              value={rleExport}
              readOnly
              className="w-full h-32 p-3 rounded-xl text-xs font-mono
                         bg-[var(--bg)] text-[var(--text)] border border-[var(--surface-border)]
                         resize-none outline-none"
            />
            <button
              onClick={handleCopy}
              className="mt-3 w-full py-2 rounded-xl text-sm font-medium
                         bg-[var(--accent)] text-white
                         active:scale-[0.98] transition-all duration-150"
            >
              {copied ? 'Copied!' : 'Copy to Clipboard'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
