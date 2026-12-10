// src/content/index.ts
// Registry of every editable content block. The values here are the defaults —
// the admin panel saves overrides to the database (ContentBlock table).
import { HERO, type HeroContent } from './hero';
import { ABOUT, type AboutContent } from './about';
import { CONTACT, type ContactConfig } from './contact';
import { FOOTER, type FooterContent } from './footer';
import { FAQS, type FaqItem } from './faq';
import { CV, type CvContent } from './cv';
import { JOURNEY_MILESTONES, type JourneyMilestone } from './journeyMilestones';
import { CLINICAL_ROTATIONS, type Rotation } from './clinicalTimeline';
import { TRAINING_PATHWAY, type TrainingStep } from './trainingPathway';
import { PUBLICATIONS, type Publication } from './publications';
import { PROJECTS, type Project } from './projects';

export type SiteContent = {
  hero: HeroContent;
  about: AboutContent;
  contact: ContactConfig;
  footer: FooterContent;
  faq: FaqItem[];
  cv: CvContent;
  milestones: JourneyMilestone[];
  rotations: Rotation[];
  training: TrainingStep[];
  publications: Publication[];
  projects: Project[];
};

export type ContentKey = keyof SiteContent;

export const CONTENT_DEFAULTS: SiteContent = {
  hero: HERO,
  about: ABOUT,
  contact: CONTACT,
  footer: FOOTER,
  faq: FAQS,
  cv: CV,
  milestones: JOURNEY_MILESTONES,
  rotations: CLINICAL_ROTATIONS,
  training: TRAINING_PATHWAY,
  publications: PUBLICATIONS,
  projects: PROJECTS,
};

export const CONTENT_KEYS = Object.keys(CONTENT_DEFAULTS) as ContentKey[];

export function isContentKey(value: string): value is ContentKey {
  return (CONTENT_KEYS as string[]).includes(value);
}

/**
 * Merge a stored value over its default. Lists replace wholesale;
 * objects are shallow-merged so newly added fields keep their defaults.
 * Returns null when the stored shape doesn't match (array vs object).
 */
export function mergeContent<K extends ContentKey>(key: K, stored: unknown): SiteContent[K] | null {
  const fallback = CONTENT_DEFAULTS[key];
  if (Array.isArray(fallback)) {
    return Array.isArray(stored) ? (stored as SiteContent[K]) : null;
  }
  if (stored && typeof stored === 'object' && !Array.isArray(stored)) {
    return { ...(fallback as object), ...(stored as object) } as SiteContent[K];
  }
  return null;
}
