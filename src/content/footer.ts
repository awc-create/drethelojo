// src/content/footer.ts
export type SocialPlatform =
  | 'linkedin'
  | 'x'
  | 'instagram'
  | 'facebook'
  | 'youtube'
  | 'scholar'
  | 'orcid'
  | 'researchgate'
  | 'email'
  | 'website';

export type SocialLink = { platform: SocialPlatform; href: string };

export type FooterContent = {
  ownerName: string;
  socials: SocialLink[];
};

export const SOCIAL_PLATFORMS: { value: SocialPlatform; label: string }[] = [
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'x', label: 'X / Twitter' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'scholar', label: 'Google Scholar' },
  { value: 'orcid', label: 'ORCID' },
  { value: 'researchgate', label: 'ResearchGate' },
  { value: 'email', label: 'Email' },
  { value: 'website', label: 'Website' },
];

export const FOOTER: FooterContent = {
  ownerName: 'Dr Ethel Ojo',
  socials: [],
};
