import { useRef, useEffect } from 'react';

// Long enough for a closing dropdown menu to finish returning focus to its trigger,
// which would otherwise steal focus from the dialog field right after it opens.
const DIALOG_FIELD_AUTO_FOCUS_DELAY_MS = 200;

/**
 * Focuses (and selects) the input the returned ref is attached to, shortly after it mounts.
 * The native `autoFocus` attribute loses to Radix focus management when a dialog is opened from a dropdown menu item.
 */
export default function useDialogFieldAutoFocus(enabled: boolean) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, DIALOG_FIELD_AUTO_FOCUS_DELAY_MS);

    // If the person clicks or presses a key before the delay ends, leave focus where they put it.
    const cancelAutoFocus = () => {
      window.clearTimeout(timer);
    };
    document.addEventListener('pointerdown', cancelAutoFocus, true);
    document.addEventListener('keydown', cancelAutoFocus, true);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('pointerdown', cancelAutoFocus, true);
      document.removeEventListener('keydown', cancelAutoFocus, true);
    };
  }, [enabled]);

  return inputRef;
}
