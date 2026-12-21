import { Metadata } from 'next';

import { getLayoutMetadata } from '@/lib/utils';
import PageTitle from '@/components/headings/PageTitle';
import LayoutParent from '@/components/layout/LayoutParent';
import { AuroraText } from '@/components/magicui/aurora-text';
import { APP_TITLE_GRADIENT_COLORS } from '@/constants/constants';
import LayoutAutoGutter from '@/components/layout/LayoutAutoGutter';
import LayoutChildrenParent from '@/components/layout/LayoutChildrenParent';

const layoutMetadata = getLayoutMetadata('API Status', 'API status');
export const metadata: Metadata = layoutMetadata;

export default function ApiStatusLayout({ children }: LayoutProps<'/api-status'>) {
  return (
    <div id="api-status-layout-parent">
      <LayoutParent>
        <LayoutAutoGutter>
          <section className="w-full">
            <PageTitle
              title={ <AuroraText colors={ APP_TITLE_GRADIENT_COLORS.apiStatus }>API Status</AuroraText> }
              subText="Live status of the API and the services behind it."
            />
          </section>
        </LayoutAutoGutter>
      </LayoutParent>
      <LayoutChildrenParent>
        <LayoutAutoGutter>{ children }</LayoutAutoGutter>
      </LayoutChildrenParent>
    </div>
  );
}
