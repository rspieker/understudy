const MediaQueryOptions = {
  'prefers-color-scheme': ['light', 'dark'],
  'prefers-contrast': ['no-preference', 'more', 'less', 'custom'],
  'prefers-reduced-motion': ['no-preference', 'reduce'],
  'prefers-reduced-transparency': ['no-preference', 'reduce'],
  'prefers-forced-colors': ['none', 'active'],
  'prefers-reduced-data': ['no-preference', 'reduce'],
} as const;

type MediaQuery = keyof typeof MediaQueryOptions;
type MediaQueryValue<Q extends MediaQuery> = (typeof MediaQueryOptions)[Q][number];

const cache = new Map<string, MediaQueryList>();

function query<Q extends MediaQuery>(name: Q, value: MediaQueryValue<Q>): MediaQueryList {
  const key = `${name}:${value}`;

  if (!cache.has(key)) {
    cache.set(key, matchMedia(`(${name}: ${value})`));
  }

  return cache.get(key) as MediaQueryList;
}

export function prefers<Q extends MediaQuery>(name: Q, value: MediaQueryValue<Q>): boolean {
  return query(name, value).matches;
}

export function listen<Q extends MediaQuery>(
  name: Q,
  callback: (value: MediaQueryValue<Q>) => void,
): () => void {
  const subscriptions = MediaQueryOptions[name].map((value) => {
    const mediaQuery = query(name, value as MediaQueryValue<Q>);
    const listener = (event: MediaQueryListEvent) => {
      if (event.matches) callback(value as MediaQueryValue<Q>);
    };

    mediaQuery.addEventListener('change', listener);

    return { mediaQuery, listener };
  });

  return () => {
    subscriptions.forEach(({ mediaQuery, listener }) => mediaQuery.removeEventListener('change', listener));
  };
}
