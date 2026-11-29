export type OnboardingPage = {id: string; title: string; body: string};

export const onboardingPages: OnboardingPage[] = [
  {
    id: 'daily',
    title: 'A quote for every day',
    body: 'Open Quotify to see a fresh quote each day, then tap New quote whenever you want another.',
  },
  {
    id: 'collect',
    title: 'Keep what moves you',
    body: 'Save favourites, group them into collections, and search thousands of quotes by author or topic.',
  },
  {
    id: 'share',
    title: 'Share it beautifully',
    body: 'Turn any quote into a styled image, add the widget to your home screen, and get a daily reminder if you like.',
  },
];
