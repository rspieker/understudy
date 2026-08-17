const MediaQueryOptions = {
  'prefers-color-scheme': ['light' , 'dark'],
  'prefers-contrast': ['more' , 'less' , 'no-preference'],
  'prefers-reduced-motion': ['reduce' , 'no-preference'],
  'prefers-reduced-transparency': ['reduce' , 'no-preference'],
  'prefers-forced-colors': ['active' , 'none'],
  'prefers-reduced-data': ['reduce' , 'no-preference'],
} as const;

type MediaQuery = keyof typeof MediaQueryOptions;

type PreferOptions = {
  [K in MediaQuery]: (typeof MediaQueryOptions)[K][number];
};

const cache: Map<MediaQuery, MediaQueryList> = new Map();

function query(query: MediaQuery): MediaQueryList {
  if (!cache.has(query)) {
    cache.set(query, window.matchMedia(query));
  }

  return cache.get(query) as MediaQueryList;
}
