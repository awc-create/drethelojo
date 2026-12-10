// src/content/about.ts
export type AboutContent = {
  title: string;
  /** Paragraphs — separated by a blank line in the admin editor */
  body: string[];
  highlights: string[];
  image: string;
  imageAlt: string;
};

export const ABOUT: AboutContent = {
  title: 'About',
  body: [
    'Future Dermatologist focused on research, clinical excellence, and AI-driven innovation.',
    'Advancing the field of dermatology through dedicated research, clinical training, and innovative technology.',
  ],
  highlights: ['Dermatology-aligned training', 'Research & publications', 'AI + medical education'],
  image: '',
  imageAlt: 'Dr Ethel Ojo',
};
