// import { persist } from './localstorage';

// export type Settings = {
//   name: string;
//   followSystemTheme: true;
//   theme: 'light' | 'dark';
//   showHints: boolean;
// };

// const mq = matchMedia('(prefers-color-scheme: dark)');
// mq.addEventListener('change', (e) => {
//     console.log('System color scheme changed to', e.matches ? 'dark' : 'light');
//     console.log('Current settings:', settings.followSystemTheme, settings.theme);
//     if (settings.followSystemTheme) {
//         settings.update((s) => ({ ...s, theme: e.matches ? 'dark' : 'light' }));
//     }
// });

// export const settings = persist<Settings>('openapish.settings', {
//   name: 'Anonymous',
//   followSystemTheme: true,
//   theme: mq.matches ? 'dark' : 'light',
//   showHints: true
// });

type Prefer<T extends string> = `prefers-${T}`;

type PreferColorScheme = Prefer<'color-scheme'>;
type PreferReducedMotion = Prefer<'reduced-motion'>;
type PreferContrast = Prefer<'contrast'>;
type PreferReducedData = Prefer<'reduced-data'>;
type PreferReducedTransparency = Prefer<'reduced-transparency'>;
type PreferSettings = PreferColorScheme | PreferReducedMotion | PreferContrast | PreferReducedData | PreferReducedTransparency;

type PreferColorSchemeValue = 'light' | 'dark';
type PreferContrastValue = 'no-preference' | 'more' | 'less' | 'custom';
type PreferReducedValue = 'no-preference' | 'reduce';
type PreferValue = PreferColorSchemeValue | PreferContrastValue | PreferReducedValue;

type PreferOptions = Record<PreferSettings, PreferValue> & {
    ['prefers-color-scheme']?: PreferColorSchemeValue;
    ['prefers-contrast']?: PreferContrastValue;
    ['prefers-reduced-motion']?: PreferReducedValue;
    ['prefers-reduced-data']?: PreferReducedValue;
    ['prefers-reduced-transparency']?: PreferReducedValue;
};

const options: Record<PreferSettings, Array<PreferValue>> = {
    'prefers-color-scheme': ['light', 'dark'],
    'prefers-contrast': ['no-preference', 'more', 'less', 'custom'],
    'prefers-reduced-data': ['no-preference', 'reduce'],
    'prefers-reduced-motion': ['no-preference', 'reduce'],
    'prefers-reduced-transparency': ['no-preference', 'reduce'],
};

const mediaQueries: Array<{ prefer: PreferSettings; value: PreferValue; query: MediaQueryList }> = [];

function query(prefer: PreferSettings, value: PreferValue): MediaQueryList {
    const found = mediaQueries.find((mq) => mq.prefer === prefer && mq.value === value);
    const record = found ?? { prefer, value, query: matchMedia(`(${prefer}: ${value})`) };

    if (!found) {
        mediaQueries.push(record);
    }

    return record.query;
}

function prefers(prefer: PreferSettings, value: PreferValue): boolean {
    return query(prefer, value).matches;
}

export function listen(prefer: PreferSettings, callback: (value: PreferOptions[typeof prefer]) => void): () => void {
    const candidates = options[prefer].map((value) => ({ value, query: query(prefer, value) }));
    const listeners = candidates.map(({ value, query }) => {
        const listener = (event: MediaQueryListEvent) => {
            if (event.matches) callback(value as PreferOptions[typeof prefer]);
        };
        query.addEventListener('change', listener);

        return { query, listener };
    });

    return () => {
        listeners.forEach(({ query, listener }) => query.removeEventListener('change', listener));
    }
}

export function prefersColorScheme(value: PreferColorSchemeValue): boolean {
    return prefers('prefers-color-scheme', value);
}

export function prefersContrast(value: PreferContrastValue): boolean {
    return prefers('prefers-contrast', value);
}

export function prefersReducedMotion(value: PreferReducedValue): boolean {
    return prefers('prefers-reduced-motion', value);
}

export function prefersReducedData(value: PreferReducedValue): boolean {
    return prefers('prefers-reduced-data', value);
}

export function prefersReducedTransparency(value: PreferReducedValue): boolean {
    return prefers('prefers-reduced-transparency', value);
}

