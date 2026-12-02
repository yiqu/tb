import { useRef, useState, useEffect, useTransition, TransitionStartFunction } from 'react';

interface RunWhenTransitionSettles {
  /** Start a transition. Run a server action inside it so the page's re-render from the action is part of it. */
  startTransition: TransitionStartFunction;
  /** Queue a callback that runs once the transition has finished and its re-render is on screen. */
  runWhenSettled: (callback: () => void) => void;
}

/**
 * Runs a callback only after a transition (e.g. a server action) has fully settled.
 *
 * Why: a server action's response carries the re-rendered page from the same server that made the change.
 * Closing a dialog changes the URL, which Next.js treats as a navigation that throws away that re-render if
 * it has not been committed yet. A follow-up router.refresh() can then reach another server instance in
 * production whose cache has not seen the change, so the page stays stale. Awaiting the action is not
 * enough, because the re-render is still pending when the action's promise resolves.
 *
 * useEffect is needed here: React only reports that a transition has finished through `isPending` turning
 * false on a render, and acting on that change after the render is what an effect is for.
 */
export default function useRunWhenTransitionSettles(): RunWhenTransitionSettles {
  const [isPending, startTransition] = useTransition();
  const [hasQueuedCallback, setHasQueuedCallback] = useState<boolean>(false);
  const queuedCallbackRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!hasQueuedCallback || isPending) {
      return;
    }

    const callback: (() => void) | null = queuedCallbackRef.current;
    queuedCallbackRef.current = null;
    setHasQueuedCallback(false);
    callback?.();
  }, [hasQueuedCallback, isPending]);

  const runWhenSettled = (callback: () => void) => {
    queuedCallbackRef.current = callback;
    setHasQueuedCallback(true);
  };

  return { startTransition, runWhenSettled };
}
