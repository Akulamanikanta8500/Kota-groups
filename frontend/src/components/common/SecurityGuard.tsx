import React, { useEffect } from 'react';

interface SecurityGuardProps {
  isVerifiedMainAdmin: boolean;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
}

/**
 * Global Stage-2 Anti-Copy, Anti-Print & Anti-Download Protection Guard.
 * Only a verified Super Main Admin (`main_admin`) may copy, print, or save pages.
 */
export const SecurityGuard: React.FC<SecurityGuardProps> = ({ isVerifiedMainAdmin }) => {
  useEffect(() => {
    document.body.classList.toggle('non-main-admin-shield', !isVerifiedMainAdmin);

    if (isVerifiedMainAdmin) {
      return () => {
        document.body.classList.remove('non-main-admin-shield');
      };
    }

    const handleCopyOrCut = (e: ClipboardEvent) => {
      if (isEditableElement(e.target)) return;
      e.preventDefault();
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (isEditableElement(e.target)) return;
      e.preventDefault();
    };

    const handleDragStart = (e: DragEvent) => {
      if (isEditableElement(e.target)) return;
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;

      if (e.key === 'PrintScreen') {
        e.preventDefault();
        return;
      }

      if (mod && (key === 'p' || key === 's' || key === 'u')) {
        e.preventDefault();
        return;
      }

      if (mod && (key === 'c' || key === 'x') && !isEditableElement(e.target)) {
        e.preventDefault();
      }
    };

    document.addEventListener('copy', handleCopyOrCut);
    document.addEventListener('cut', handleCopyOrCut);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('dragstart', handleDragStart);
    window.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('copy', handleCopyOrCut);
      document.removeEventListener('cut', handleCopyOrCut);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('dragstart', handleDragStart);
      window.removeEventListener('keydown', handleKeyDown, true);
      document.body.classList.remove('non-main-admin-shield');
    };
  }, [isVerifiedMainAdmin]);

  return null;
};
