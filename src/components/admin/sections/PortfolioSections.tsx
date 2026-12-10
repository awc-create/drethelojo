// src/components/admin/sections/PortfolioSections.tsx
// Journey (milestones + rotations), Training, Research and Projects editors.
'use client';

import type { JourneyMilestone } from '@/content/journeyMilestones';
import type { Rotation } from '@/content/clinicalTimeline';
import type { TrainingStatus, TrainingStep } from '@/content/trainingPathway';
import type {
  Publication,
  PublicationLinks,
  PublicationRole,
  PublicationStatus,
  PublicationType,
} from '@/content/publications';
import type { Project, ProjectLinkKey, ProjectStatus, ProjectType } from '@/content/projects';
import { BlockEditor } from './BlockEditor';
import { CollectionEditor, type Badge } from '../ui/CollectionEditor';
import {
  Grid,
  Group,
  LinkMapField,
  ListField,
  NumberField,
  SelectField,
  TagsField,
  TextArea,
  TextField,
  Toggle,
} from '../ui/fields';
import { MediaField } from '../ui/MediaField';
import ui from '../ui/ui.module.scss';

const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}`;
const thisYear = new Date().getFullYear();

function fmtDate(iso?: string) {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
}

/* ─────────────── Milestones ─────────────── */
export function MilestonesSection() {
  return (
    <BlockEditor
      block="milestones"
      eyebrow="Journey"
      title="Milestones"
      lead="The short summary at the top of the Journey page: where you are now and what's coming next."
      viewPath="/journey"
    >
      {(items, set) => (
        <CollectionEditor<JourneyMilestone>
          items={items}
          onChange={set}
          noun="milestone"
          getTitle={(m) => m.value}
          getSubtitle={(m) => m.label}
          getBadges={(m) => (m.tone === 'olive' ? [{ label: 'Highlighted', on: true }] : [])}
          create={() => ({ label: '', value: '', detail: '', tone: 'neutral' })}
          renderForm={(m, update) => (
            <Grid>
              <TextField
                label="Small label"
                placeholder="Current path"
                value={m.label}
                onChange={(label) => update({ label })}
              />
              <TextField
                label="Main text"
                placeholder="IMT 1"
                value={m.value}
                onChange={(value) => update({ value })}
              />
              <TextField
                full
                label="Detail (optional)"
                placeholder="Internal Medicine Training"
                value={m.detail}
                onChange={(detail) => update({ detail })}
              />
              <div className={ui.full}>
                <Toggle
                  label="Highlight in olive"
                  description="Use this on the one or two you most want people to notice."
                  checked={m.tone === 'olive'}
                  onChange={(on) => update({ tone: on ? 'olive' : 'neutral' })}
                />
              </div>
            </Grid>
          )}
        />
      )}
    </BlockEditor>
  );
}

/* ─────────────── Rotations ─────────────── */
export function RotationsSection() {
  return (
    <BlockEditor
      block="rotations"
      eyebrow="Journey"
      title="Clinical rotations"
      lead="Your rotations, in order. The site works out which one you're on now from the dates."
      viewPath="/journey"
    >
      {(items, set) => (
        <CollectionEditor<Rotation>
          items={items}
          onChange={set}
          noun="rotation"
          getTitle={(r) => r.title}
          getSubtitle={(r) => [fmtDate(r.start), fmtDate(r.end)].filter(Boolean).join(' → ')}
          getBadges={(r) => {
            const now = Date.now();
            const s = new Date(r.start).getTime();
            const e = new Date(r.end).getTime();
            if (now >= s && now < e) return [{ label: 'Now', on: true }];
            if (now < s) return [{ label: 'Upcoming' }];
            return [{ label: 'Done' }];
          }}
          getSearchText={(r) => `${r.title} ${r.location ?? ''} ${r.summary ?? ''}`}
          create={() => ({
            title: '',
            location: '',
            start: new Date().toISOString().slice(0, 10),
            end: '',
            summary: '',
            skills: [],
            competencies: [],
            goals: [],
          })}
          renderForm={(r, update) => (
            <Grid>
              <TextField
                label="Title"
                placeholder="IMT: ICU"
                value={r.title}
                onChange={(title) => update({ title })}
              />
              <TextField
                label="Location / department"
                value={r.location}
                onChange={(location) => update({ location })}
              />
              <TextField
                type="date"
                label="Start"
                value={r.start}
                onChange={(start) => update({ start })}
              />
              <TextField
                type="date"
                label="End"
                hint="Use the day after your last day."
                value={r.end}
                onChange={(end) => update({ end })}
              />
              <TextArea
                full
                rows={3}
                label="Summary"
                value={r.summary}
                onChange={(summary) => update({ summary })}
              />
              <ListField
                full
                label="Skills"
                addLabel="Add skill"
                value={r.skills}
                onChange={(skills) => update({ skills })}
              />
              <TagsField
                full
                label="Competencies"
                value={r.competencies}
                onChange={(competencies) => update({ competencies })}
              />
              <ListField
                full
                label="Goals"
                addLabel="Add goal"
                value={r.goals}
                onChange={(goals) => update({ goals })}
              />
            </Grid>
          )}
        />
      )}
    </BlockEditor>
  );
}

/* ─────────────── Training pathway ─────────────── */
const TRAINING_STATUSES: TrainingStatus[] = ['Completed', 'Current', 'Next', 'Planned'];

export function TrainingSection() {
  return (
    <BlockEditor
      block="training"
      eyebrow="Portfolio"
      title="Training pathway"
      lead="The route into dermatology, step by step, as shown on the Training page."
      viewPath="/training"
    >
      {(items, set) => (
        <CollectionEditor<TrainingStep>
          items={items}
          onChange={set}
          noun="step"
          getTitle={(t) => t.title}
          getSubtitle={(t) => t.duration}
          getBadges={(t) => (t.status ? [{ label: t.status, on: t.status === 'Current' }] : [])}
          create={() => ({
            id: newId('step'),
            title: '',
            summary: '',
            requirements: [],
            outputs: [],
          })}
          duplicate={(t) => ({ ...structuredClone(t), id: newId('step') })}
          renderForm={(t, update) => (
            <Grid>
              <TextField label="Title" value={t.title} onChange={(title) => update({ title })} />
              <TextField
                label="Duration"
                placeholder="2 years"
                value={t.duration}
                onChange={(duration) => update({ duration })}
              />
              <SelectField<TrainingStatus>
                label="Status"
                allowEmpty="Not set"
                options={TRAINING_STATUSES}
                value={t.status}
                onChange={(status) => update({ status })}
              />
              <TextField
                label="Small note (optional)"
                value={t.note}
                onChange={(note) => update({ note })}
              />
              <TextArea
                full
                rows={3}
                label="Summary"
                value={t.summary}
                onChange={(summary) => update({ summary })}
              />
              <ListField
                full
                label="Requirements"
                addLabel="Add requirement"
                value={t.requirements}
                onChange={(requirements) => update({ requirements })}
              />
              <ListField
                full
                label="What you gain"
                addLabel="Add outcome"
                value={t.outputs}
                onChange={(outputs) => update({ outputs })}
              />
            </Grid>
          )}
        />
      )}
    </BlockEditor>
  );
}

/* ─────────────── Publications ─────────────── */
const PUB_TYPES: PublicationType[] = [
  'Journal',
  'Preprint',
  'Abstract',
  'Poster',
  'Presentation',
  'Game',
  'Other',
];
const PUB_ROLES: PublicationRole[] = ['First author', 'Co-author', 'Contributor'];
const PUB_STATUSES: PublicationStatus[] = ['Published', 'Submitted', 'Under review', 'In prep'];
const PUB_LINKS: { key: keyof PublicationLinks; label: string; placeholder?: string }[] = [
  { key: 'doi', label: 'DOI', placeholder: 'https://doi.org/…' },
  { key: 'pubmed', label: 'PubMed' },
  { key: 'journal', label: 'Journal page' },
  { key: 'pdf', label: 'PDF' },
  { key: 'preprint', label: 'Preprint (medRxiv…)' },
  { key: 'arxiv', label: 'arXiv' },
  { key: 'slides', label: 'Slides' },
  { key: 'github', label: 'GitHub' },
  { key: 'osf', label: 'OSF' },
  { key: 'project', label: 'Related project', placeholder: '/projects/…' },
];

export function PublicationsSection() {
  return (
    <BlockEditor
      block="publications"
      eyebrow="Portfolio"
      title="Research & publications"
      lead="Your papers, posters, abstracts and talks. Anything marked as featured shows up on the home page."
      viewPath="/research"
    >
      {(items, set) => (
        <CollectionEditor<Publication>
          items={items}
          onChange={set}
          noun="publication"
          getTitle={(p) => p.title}
          getSubtitle={(p) => [p.year, p.type, p.venue].filter(Boolean).join(' · ')}
          getBadges={(p) => {
            const badges: Badge[] = [];
            if (p.featured) badges.push({ label: 'Featured', on: true });
            if (p.status && p.status !== 'Published') badges.push({ label: p.status });
            return badges;
          }}
          getSearchText={(p) => `${p.title} ${p.venue ?? ''} ${p.year} ${(p.tags ?? []).join(' ')}`}
          create={() => ({
            id: newId('pub'),
            title: '',
            year: thisYear,
            type: 'Journal',
            role: 'Co-author',
            status: 'In prep',
            tags: [],
            links: {},
          })}
          duplicate={(p) => ({
            ...structuredClone(p),
            id: newId('pub'),
            title: `${p.title} (copy)`,
          })}
          renderForm={(p, update) => (
            <Grid>
              <TextArea
                full
                rows={2}
                label="Title"
                value={p.title}
                onChange={(title) => update({ title })}
              />
              <NumberField
                label="Year"
                min={1990}
                max={thisYear + 5}
                value={p.year}
                onChange={(year) => update({ year: year ?? thisYear })}
              />
              <TextField
                label="Journal / venue"
                value={p.venue}
                onChange={(venue) => update({ venue })}
              />
              <SelectField<PublicationType>
                label="Type"
                options={PUB_TYPES}
                value={p.type}
                onChange={(type) => type && update({ type })}
              />
              <SelectField<PublicationRole>
                label="Your role"
                options={PUB_ROLES}
                value={p.role}
                onChange={(role) => role && update({ role })}
              />
              <SelectField<PublicationStatus>
                label="Status"
                allowEmpty="Not set"
                options={PUB_STATUSES}
                value={p.status}
                onChange={(status) => update({ status })}
              />
              <div style={{ alignSelf: 'end' }}>
                <Toggle
                  label="Featured"
                  description="Show on the home page"
                  checked={p.featured}
                  onChange={(featured) => update({ featured })}
                />
              </div>
              <TextArea
                full
                rows={3}
                label="Short summary"
                value={p.summary}
                onChange={(summary) => update({ summary })}
              />
              <TagsField full label="Tags" value={p.tags} onChange={(tags) => update({ tags })} />

              <Group title="Links">
                <LinkMapField<keyof PublicationLinks>
                  label="Where to read it"
                  keys={PUB_LINKS}
                  value={p.links}
                  onChange={(links) => update({ links })}
                />
              </Group>

              <Group title="Citation & metrics">
                <Grid>
                  <TextArea
                    full
                    rows={3}
                    label="Citation (optional)"
                    hint="Leave this empty and the site will write it for you."
                    value={p.citation}
                    onChange={(citation) => update({ citation })}
                  />
                  <NumberField
                    label="Citations"
                    min={0}
                    value={p.metrics?.citations}
                    onChange={(citations) => update({ metrics: { ...p.metrics, citations } })}
                  />
                  <NumberField
                    label="Impact factor"
                    min={0}
                    value={p.metrics?.impactFactor}
                    onChange={(impactFactor) => update({ metrics: { ...p.metrics, impactFactor } })}
                  />
                </Grid>
              </Group>
            </Grid>
          )}
        />
      )}
    </BlockEditor>
  );
}

/* ─────────────── Projects ─────────────── */
const PROJECT_TYPES: ProjectType[] = ['AI', 'Education', 'Clinical', 'Research', 'Other'];
const PROJECT_STATUSES: ProjectStatus[] = ['Active', 'In progress', 'Published', 'Paused'];
const PROJECT_LINKS: { key: ProjectLinkKey; label: string; placeholder?: string }[] = [
  { key: 'demo', label: 'Live demo / play' },
  { key: 'docs', label: 'Write-up / page', placeholder: '/projects/…' },
  { key: 'paper', label: 'Paper' },
  { key: 'slides', label: 'Slides' },
  { key: 'video', label: 'Video' },
  { key: 'github', label: 'GitHub' },
];

export function ProjectsSection() {
  return (
    <BlockEditor
      block="projects"
      eyebrow="Portfolio"
      title="Projects"
      lead="Your AI, teaching and clinical projects. The first two you mark as featured show on the home page."
      viewPath="/projects"
    >
      {(items, set) => (
        <CollectionEditor<Project>
          items={items}
          onChange={set}
          noun="project"
          getTitle={(p) => p.title}
          getSubtitle={(p) => [p.type, p.status, p.year].filter(Boolean).join(' · ')}
          getBadges={(p) => (p.featured ? [{ label: 'Featured', on: true }] : [])}
          getSearchText={(p) => `${p.title} ${p.summary} ${(p.tags ?? []).join(' ')}`}
          create={() => ({
            id: newId('project'),
            title: '',
            type: 'Research',
            status: 'In progress',
            year: thisYear,
            summary: '',
            tags: [],
            stack: [],
            links: {},
          })}
          duplicate={(p) => ({
            ...structuredClone(p),
            id: newId('project'),
            title: `${p.title} (copy)`,
          })}
          renderForm={(p, update) => (
            <Grid>
              <TextField
                full
                label="Title"
                value={p.title}
                onChange={(title) => update({ title })}
              />
              <SelectField<ProjectType>
                label="Type"
                options={PROJECT_TYPES}
                value={p.type}
                onChange={(type) => type && update({ type })}
              />
              <SelectField<ProjectStatus>
                label="Status"
                options={PROJECT_STATUSES}
                value={p.status}
                onChange={(status) => status && update({ status })}
              />
              <NumberField
                label="Year"
                min={1990}
                max={thisYear + 5}
                value={p.year}
                onChange={(year) => update({ year })}
              />
              <div style={{ alignSelf: 'end' }}>
                <Toggle
                  label="Featured"
                  description="Show on the home page"
                  checked={p.featured}
                  onChange={(featured) => update({ featured })}
                />
              </div>
              <TextArea
                full
                rows={3}
                label="Summary"
                hint="One or two sentences. This is what shows on the project card."
                value={p.summary}
                onChange={(summary) => update({ summary })}
              />
              <TextArea
                full
                rows={5}
                label="More detail (optional)"
                value={p.detail}
                onChange={(detail) => update({ detail })}
              />
              <TagsField label="Tags" value={p.tags} onChange={(tags) => update({ tags })} />
              <TagsField
                label="Tools / stack"
                value={p.stack}
                onChange={(stack) => update({ stack })}
              />

              <Group title="Cover image">
                <Grid>
                  <MediaField
                    full
                    label="Image"
                    folder="projects"
                    value={p.cover?.src}
                    onChange={(src) =>
                      update({ cover: src ? { src, alt: p.cover?.alt ?? p.title } : undefined })
                    }
                  />
                  <TextField
                    full
                    label="Image description"
                    value={p.cover?.alt}
                    onChange={(alt) => update({ cover: { src: p.cover?.src ?? '', alt } })}
                  />
                </Grid>
              </Group>

              <Group title="Links">
                <LinkMapField<ProjectLinkKey>
                  label="Project links"
                  keys={PROJECT_LINKS}
                  value={p.links}
                  onChange={(links) => update({ links })}
                />
              </Group>

              <Group title="Metrics">
                <Grid>
                  <NumberField
                    label="Users"
                    min={0}
                    value={p.metrics?.users}
                    onChange={(users) => update({ metrics: { ...p.metrics, users } })}
                  />
                  <NumberField
                    label="Citations"
                    min={0}
                    value={p.metrics?.citations}
                    onChange={(citations) => update({ metrics: { ...p.metrics, citations } })}
                  />
                  <NumberField
                    label="GitHub stars"
                    min={0}
                    value={p.metrics?.stars}
                    onChange={(stars) => update({ metrics: { ...p.metrics, stars } })}
                  />
                </Grid>
              </Group>
            </Grid>
          )}
        />
      )}
    </BlockEditor>
  );
}
