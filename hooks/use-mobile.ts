import * as React from 'react';

/**
 * Below this width the left nav becomes a drawer. It must equal the Tailwind `sm` breakpoint
 * (`--breakpoint-sm` in app/(base)/screen-sizes.css), because components/ui/sidebar.tsx shows the
 * desktop nav with `sm:` classes.
 */
const MOBILE_BREAKPOINT = 1300;

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>();

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };
    mql.addEventListener('change', onChange);
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  return !!isMobile;
}
