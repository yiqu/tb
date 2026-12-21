import { Suspense } from 'react';
import { Info, Brush, Shield, Activity, Settings, UserRound, ScrollText } from 'lucide-react';

import Link from '@/shared/components/Link';
import Typography from '@/components/typography/Typography';
import { DropdownMenuItem, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/custom/dropdown-menu';

import FooterAvatarLogo from './FooterAvatarLogo';
import FooterAvatarText from './FooterAvatarText';
import ReauthButton from './footer-menu/ReauthButton';
import FooterMenuContentWrapper from './FooterMenuContentWrapper';

export default function FooterMenuContent() {
  return (
    <FooterMenuContentWrapper>
      <DropdownMenuLabel className="p-0 font-normal">
        <div className={ `flex items-center gap-2 px-1 py-1.5` }>
          <Suspense>
            <FooterAvatarLogo />
          </Suspense>
          <Suspense>
            <FooterAvatarText />
          </Suspense>
        </div>
      </DropdownMenuLabel>

      <DropdownMenuSeparator />

      <DropdownMenuGroup>
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link href={ `/account` }>
            <Settings />
            Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link href={ `/account/personal-info` }>
            <UserRound />
            Account
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild className="cursor-pointer">
          <Link href={ `/art` }>
            <Brush />
            Art
          </Link>
        </DropdownMenuItem>
      </DropdownMenuGroup>

      <DropdownMenuGroup>
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link href={ `/` } prefetch={ true }>
            <ScrollText />
            Changelog
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild className="cursor-pointer">
          <Link href={ `/page-info` }>
            <Info />
            Page Information
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild className="cursor-pointer">
          <Link href={ `/api-status` }>
            <Activity />
            <Typography as="span">API Status</Typography>
          </Link>
        </DropdownMenuItem>
      </DropdownMenuGroup>

      <DropdownMenuGroup>
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link href={ `/login` }>
            <Shield />
            Admin Panel
          </Link>
        </DropdownMenuItem>
      </DropdownMenuGroup>

      <DropdownMenuSeparator />

      <ReauthButton />
    </FooterMenuContentWrapper>
  );
}
