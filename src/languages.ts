/** What each language version of the site is expected to say, so specs stay free of copy. */
export interface Language {
  readonly code: 'en' | 'tr';
  readonly path: string;
  readonly text: {
    readonly pauseMotion: string;
    readonly resumeMotion: string;
    readonly runnerIdle: string;
    readonly darkMode: string;
    readonly evidence: string;
  };
}

export const EN: Language = {
  code: 'en',
  path: '/',
  text: {
    pauseMotion: 'Pause animations',
    resumeMotion: 'Resume animations',
    runnerIdle: 'Scroll to run the suites.',
    darkMode: 'Dark mode',
    evidence: 'Evidence from the public project',
  },
};

export const TR: Language = {
  code: 'tr',
  path: '/tr/',
  text: {
    pauseMotion: 'Animasyonları durdur',
    resumeMotion: 'Animasyonları başlat',
    runnerIdle: 'Testleri çalıştırmak için sayfayı kaydırın.',
    darkMode: 'Koyu tema',
    evidence: 'Açık kaynak projeden kanıtlar',
  },
};

export const LANGUAGES = [EN, TR] as const;
