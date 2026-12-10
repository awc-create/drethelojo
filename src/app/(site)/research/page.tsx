// src/app/research/page.tsx
import ResearchClient from './ResearchClient';
import { getContent } from '@/lib/content';

export default async function ResearchPage() {
  const publications = await getContent('publications');
  return <ResearchClient initialPublications={publications} />;
}
