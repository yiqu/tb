'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Popover as PopoverPrimitive } from 'radix-ui';

import { Button } from '@/components/ui/button';
import Typography from '@/components/typography/Typography';

import { API_STATUS_TEXT } from '../constants/api-status.constants';

interface ApiStatusPageLinkProps {
  /** The status page. */
  href: string;
}

/**
 * The "View status page" link at the bottom of the popover. It is a popover close button as well,
 * so the popover does not stay open over the page it just went to.
 */
export default function ApiStatusPageLink({ href }: ApiStatusPageLinkProps) {
  return (
    <PopoverPrimitive.Close asChild>
      <Button variant="outline" size="sm" className="w-full" asChild>
        <Link href={ href }>
          <Typography as="span">{ API_STATUS_TEXT.viewPage }</Typography>
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </Button>
    </PopoverPrimitive.Close>
  );
}
