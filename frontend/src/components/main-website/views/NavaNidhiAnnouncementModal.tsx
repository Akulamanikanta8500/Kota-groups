import React, { useEffect } from 'react';
import { CalendarClock, Info, X } from 'lucide-react';

interface NavaNidhiAnnouncementModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NavaNidhiAnnouncementModal: React.FC<NavaNidhiAnnouncementModalProps> = ({
  isOpen,
  onClose
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      data-no-translate="true"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nava-nidhi-notice-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#022c22] text-[#ecfdf5] border-2 border-[#fbbf24] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-[#064e3b] border-b border-[#fbbf24]/40 px-5 py-4 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#022c22] border border-[#fbbf24]/60 text-[#fbbf24] flex items-center justify-center shrink-0">
              <CalendarClock className="w-5 h-5" />
            </div>
            <div>
              <span className="inline-block text-[10px] font-black uppercase tracking-wider text-[#fbbf24]">
                Official Circle Launch Update
              </span>
              <h3
                id="nava-nidhi-notice-title"
                className="text-sm sm:text-base font-black text-white leading-snug mt-0.5"
              >
                IMPORTANT ANNOUNCEMENT – NAVA NIDHI MULTIPURPOSE LIMITED
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close announcement modal"
            className="w-9 h-9 rounded-xl bg-[#022c22] hover:bg-[#047857] text-[#fbbf24] border border-[#fbbf24]/40 flex items-center justify-center shrink-0 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-4 text-xs sm:text-sm leading-relaxed text-[#ecfdf5]">
          <p className="font-semibold text-[#fde68a]">
            The Nava Nidhi Multipurpose Limited circle, which is the last circle in Kota Group India, is planned to be officially launched in March or April 2027.
          </p>

          <p>
            The activities of the organization will commence after its official launch.
          </p>

          <p className="text-[#d1fae5]">
            Until then, any information displayed in this circle should be treated as advance information only. The relevant activities will begin only after the official launch and completion of the necessary approvals.
          </p>

          <div className="bg-[#064e3b]/80 border border-[#fbbf24]/30 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[#a7f3d0]">
            <Info className="w-4 h-4 text-[#fbbf24] shrink-0 mt-0.5" />
            <span>
              Notice: Advance information only. Activities will commence strictly after official launch and completion of required approvals.
            </span>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 sm:px-6 py-4 bg-[#011e17] border-t border-emerald-900/80 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#fbbf24] hover:brightness-105 text-[#022c22] font-black text-xs cursor-pointer shadow"
          >
            Close Notice
          </button>
        </div>
      </div>
    </div>
  );
};
