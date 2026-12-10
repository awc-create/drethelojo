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
      lead="The top of your home page: your name, headline, photo and the two buttons."
      viewPath="/"
    >
      {(hero, _set, patch) => (
        <>
          <HeroPreview hero={hero} />

          <Card title="Words" hint="Short is better. One or two lines for the headline looks best.">
            <Grid>
              <TextField
                full
                label="Line above your name"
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
                label="Sentence under the headline"
                value={hero.sub}
                maxLength={240}
                onChange={(sub) => patch({ sub })}
              />
            </Grid>
          </Card>

          <Card
            title="Buttons"
            hint="A link can be a page on your site, like /research, or a full web address."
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
                label="Little tags under the buttons"
                value={hero.chips}
                onChange={(chips) => patch({ chips })}
              />
            </Grid>
          </Card>

          <Card title="Portrait" hint="A tall photo works best. JPG or WEBP, under 8MB.">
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
                hint="A few words describing the photo, for people using screen readers."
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
