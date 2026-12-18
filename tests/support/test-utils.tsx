import { type RenderOptions, render } from '@testing-library/react';
import { type Locale, NextIntlClientProvider } from 'next-intl';
import type { PropsWithChildren, ReactElement } from 'react';

import { SidebarProvider } from '~/components/ui/sidebar';

interface IntlRenderOptions extends Omit<RenderOptions, 'wrapper'> {
    locale?: Locale;
    // Pass only the namespaces/keys a test needs — these are runtime messages,
    // not the full generated dictionary. Missing keys fall back to the key name
    // (see onError/getMessageFallback) so tests never throw on an absent message.
    messages?: Record<string, unknown>;
    // Wrap in SidebarProvider too — for components that call `useSidebar`.
    sidebar?: boolean;
}

const noop = () => {};

type TestProvidersProps = PropsWithChildren<Required<Pick<IntlRenderOptions, 'locale' | 'messages' | 'sidebar'>>>;

// Module-level so React keeps one stable component identity across renders
// (Biome `noComponentHookFactories`).
const TestProviders = ({ locale, messages, sidebar, children }: TestProvidersProps) => (
    <NextIntlClientProvider locale={locale} messages={messages} onError={noop} getMessageFallback={({ key }) => key}>
        {sidebar ? <SidebarProvider>{children}</SidebarProvider> : children}
    </NextIntlClientProvider>
);

/**
 * Render a component that depends on next-intl (`useTranslations`, `useLocale`).
 * Components with no i18n dependency can use plain `render` from RTL instead.
 * Providers wrap `ui` directly (no RTL `wrapper`), so `rerender` does not re-apply them.
 */
export function renderWithIntl(
    ui: ReactElement,
    { locale = 'en-US', messages = {}, sidebar = false, ...options }: IntlRenderOptions = {}
) {
    return render(
        <TestProviders locale={locale} messages={messages} sidebar={sidebar}>
            {ui}
        </TestProviders>,
        options
    );
}

export * from '@testing-library/react';
