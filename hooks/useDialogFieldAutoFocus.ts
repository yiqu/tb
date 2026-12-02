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

    return () => {
      window.clearTimeout(timer);
    };
  }, [enabled]);

  return inputRef;
}
