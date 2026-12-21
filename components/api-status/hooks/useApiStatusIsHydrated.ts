'use client';

import { useSyncExternalStore } from 'react';

function subscribeToNothing(): () => void {
  return () => {};
}

function getClientValue(): boolean {
  return true;
}

function getServerValue(): boolean {
  return false;
}

/**
 * `false` on the server and while React hydrates the server HTML, `true` right after.
 *
 * The API status is shared between the top nav button and the status page, and those hydrate at
 * different moments. The button can finish its first check before the page hydrates, and the page
 * would then hydrate with a result the server HTML (a skeleton) does not have: a hydration error.
 * Holding the result back until hydration is over avoids that. `useSyncExternalStore` does it
 * without an effect.
 */
export function useApiStatusIsHydrated(): boolean {
  return useSyncExternalStore(subscribeToNothing, getClientValue, getServerValue);
}
