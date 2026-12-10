// src/content/hero.ts
export type HeroLink = { label: string; href: string };

export type HeroContent = {
  kicker: string;
  name: string;
  headline: string;
  sub: string;
  primaryCta: HeroLink;
  secondaryCta: HeroLink;
  chips: string[];
  image: string;
  imageAlt: string;
};

export const HERO: HeroContent = {
  kicker: 'Future Dermatologist · Research-Driven · AI + Education',
  name: 'Dr Ethel Ojo',
  headline:
    'Future Dermatologist focused on research, clinical excellence, and AI-driven innovation.',
  sub: 'Advancing the field of dermatology through dedicated research, clinical training, and innovative technology.',
  primaryCta: { label: 'View Research', href: '/research' },
  secondaryCta: { label: 'Explore Journey', href: '/journey' },
  chips: [
    'Publications',
    'Dermatology AI Project',
    'Teaching App Development',
    'Training Milestones',
  ],
  image: '/assets/home/ethel-hero.jpeg',
  imageAlt: 'Dr Ethel Ojo',
};
