// src/components/admin/sections/HeroSection.tsx
'use client';

import type { HeroContent } from '@/content/hero';
import { BlockEditor } from './BlockEditor';
import { Card, Grid, TagsField, TextArea, TextField } from '../ui/fields';
import { MediaField } from '../ui/MediaField';
import p from './Preview.module.scss';

/* eslint-disable @next/next/no-img-element -- live preview */

function HeroPreview({ hero }: { hero: HeroContent }) {
  return (
    <div className={p.hero} aria-label="Live preview">
      <span className={p.label}>Live preview</span>
      <div className={p.heroGrid}>
        <div>
          <p className={p.kicker}>{hero.kicker}</p>
          <h2 className={p.name}>{hero.name}</h2>
          <p className={p.headline}>{hero.headline}</p>
          <p className={p.sub}>{hero.sub}</p>
          <div className={p.ctas}>
            {hero.primaryCta.label ? (
              <span className={p.primary}>{hero.primaryCta.label}</span>
            ) : null}
            {hero.secondaryCta.label ? (
              <span className={p.secondary}>{hero.secondaryCta.label}</span>
            ) : null}
          </div>
          <div className={p.chips}>
            {hero.chips.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </div>
        </div>
        <div className={p.portrait}>{hero.image ? <img src={hero.image} alt="" /> : null}</div>
      </div>
    </div>
  );
}

export default function HeroSection() {
  return (
    <BlockEditor
      block="hero"
      eyebrow="Home page"
      title="Hero"
      lead="The first thing visitors see — your name, headline, portrait and the two main buttons."
      viewPath="/"
    >
      {(hero, _set, patch) => (
        <>
          <HeroPreview hero={hero} />

          <Card title="Words" hint="Keep the headline to one or two lines for the cleanest look.">
            <Grid>
              <TextField
                full
                label="Small line above your name"
                value={hero.kicker}
                maxLength={90}
                onChange={(kicker) => patch({ kicker })}
              />
              <TextField full label="Name" value={hero.name} onChange={(name) => patch({ name })} />
              <TextArea
                full
                rows={2}
                label="Headline"
                value={hero.headline}
                maxLength={160}
                onChange={(headline) => patch({ headline })}
              />
              <TextArea
                full
                rows={3}
                label="Supporting sentence"
                value={hero.sub}
                maxLength={240}
                onChange={(sub) => patch({ sub })}
              />
            </Grid>
          </Card>

          <Card
            title="Buttons"
            hint="Links can be a page on the site (e.g. /research) or a full web address."
          >
            <Grid>
              <TextField
                label="Main button text"
                value={hero.primaryCta.label}
                onChange={(label) => patch({ primaryCta: { ...hero.primaryCta, label } })}
              />
              <TextField
                label="Main button link"
                value={hero.primaryCta.href}
                placeholder="/research"
                onChange={(href) => patch({ primaryCta: { ...hero.primaryCta, href } })}
              />
              <TextField
                label="Second button text"
                value={hero.secondaryCta.label}
                onChange={(label) => patch({ secondaryCta: { ...hero.secondaryCta, label } })}
              />
              <TextField
                label="Second button link"
                value={hero.secondaryCta.href}
                placeholder="/journey"
                onChange={(href) => patch({ secondaryCta: { ...hero.secondaryCta, href } })}
              />
              <TagsField
                full
                label="Highlight chips"
                value={hero.chips}
                onChange={(chips) => patch({ chips })}
              />
            </Grid>
          </Card>

          <Card title="Portrait" hint="A tall (portrait) photo works best. JPG or WEBP, under 8MB.">
            <Grid>
              <MediaField
                full
                label="Photo"
                folder="hero"
                value={hero.image}
                onChange={(image) => patch({ image })}
              />
              <TextField
                full
                label="Photo description"
                hint="Read aloud by screen readers."
                value={hero.imageAlt}
                onChange={(imageAlt) => patch({ imageAlt })}
              />
            </Grid>
          </Card>
        </>
      )}
    </BlockEditor>
  );
}
