// src/components/admin/sections/PageSections.tsx
// About, Contact, Footer, FAQ and CV editors.
'use client';

import { FiExternalLink } from 'react-icons/fi';
import type { ContactLink } from '@/content/contact';
import type { FaqItem } from '@/content/faq';
import { SOCIAL_PLATFORMS, type SocialLink } from '@/content/footer';
import { BlockEditor } from './BlockEditor';
import { Card, cx, Grid, LinksField, ListField, TextArea, TextField } from '../ui/fields';
import { CollectionEditor } from '../ui/CollectionEditor';
import { MediaField } from '../ui/MediaField';
import ui from '../ui/ui.module.scss';

/* ─────────────── About ─────────────── */
export function AboutSection() {
  return (
    <BlockEditor
      block="about"
      eyebrow="Pages"
      title="About"
      lead="Tell people a bit about yourself. Each paragraph shows separately on the About page."
      viewPath="/about"
    >
      {(about, _set, patch) => (
        <>
          <Card title="Story">
            <Grid>
              <TextField
                full
                label="Page title"
                value={about.title}
                onChange={(title) => patch({ title })}
              />
              <ListField
                full
                multiline
                label="Paragraphs"
                addLabel="Add paragraph"
                value={about.body}
                onChange={(body) => patch({ body })}
              />
              <ListField
                full
                label="Highlights"
                hint="A few short points, like what you focus on or care about."
                addLabel="Add highlight"
                value={about.highlights}
                onChange={(highlights) => patch({ highlights })}
              />
            </Grid>
          </Card>
          <Card
            title="Photo"
            hint="Optional. If you leave this empty, the page shows an illustration instead."
          >
            <Grid>
              <MediaField
                full
                label="Photo"
                folder="about"
                value={about.image}
                onChange={(image) => patch({ image })}
              />
              <TextField
                full
                label="Photo description"
                value={about.imageAlt}
                onChange={(imageAlt) => patch({ imageAlt })}
              />
            </Grid>
          </Card>
        </>
      )}
    </BlockEditor>
  );
}

/* ─────────────── Contact ─────────────── */
export function ContactSection() {
  return (
    <BlockEditor
      block="contact"
      eyebrow="Pages"
      title="Contact"
      lead="How people can get in touch. This shows on the home page and the Contact page."
      viewPath="/contact"
    >
      {(contact, _set, patch) => (
        <>
          <Card title="Message">
            <Grid>
              <TextField
                full
                label="Heading"
                value={contact.title}
                onChange={(title) => patch({ title })}
              />
              <TextArea
                full
                rows={3}
                label="Intro"
                value={contact.lead}
                onChange={(lead) => patch({ lead })}
              />
              <TextField
                type="email"
                label="Email address"
                value={contact.email}
                onChange={(email) => patch({ email })}
              />
              <TextField
                label="Location"
                value={contact.location}
                placeholder="United Kingdom"
                onChange={(location) => patch({ location })}
              />
              <TextField
                full
                label="Small line at the bottom"
                value={contact.note}
                placeholder="Dermatology · Research · AI · Education"
                onChange={(note) => patch({ note })}
              />
            </Grid>
          </Card>
          <Card
            title="Profile links"
            hint="LinkedIn, Google Scholar, ORCID, or anywhere else people can find your work."
          >
            <LinksField<ContactLink>
              label="Links"
              firstKey="label"
              firstLabel="Name"
              value={contact.links}
              create={() => ({ label: '', href: '' })}
              onChange={(links) => patch({ links })}
            />
          </Card>
        </>
      )}
    </BlockEditor>
  );
}

/* ─────────────── Footer ─────────────── */
export function FooterSection() {
  return (
    <BlockEditor
      block="footer"
      eyebrow="Pages"
      title="Footer & socials"
      lead="The social icons and your name at the bottom of every page."
      viewPath="/"
    >
      {(footer, _set, patch) => (
        <Card>
          <Grid>
            <TextField
              full
              label="Name in the copyright line"
              value={footer.ownerName}
              onChange={(ownerName) => patch({ ownerName })}
            />
            <div className={ui.full}>
              <LinksField<SocialLink>
                label="Social icons"
                hint="Only the ones you add here will show up."
                firstKey="platform"
                firstLabel="Platform"
                firstOptions={SOCIAL_PLATFORMS}
                value={footer.socials}
                create={() => ({ platform: 'linkedin', href: '' })}
                addLabel="Add social link"
                onChange={(socials) => patch({ socials })}
              />
            </div>
          </Grid>
        </Card>
      )}
    </BlockEditor>
  );
}

/* ─────────────── FAQ ─────────────── */
export function FaqSection() {
  return (
    <BlockEditor
      block="faq"
      eyebrow="Pages"
      title="FAQs"
      lead="Questions people often ask you, like how to collaborate, book you to speak, or get mentoring."
      viewPath="/faq"
    >
      {(faqs, set) => (
        <CollectionEditor<FaqItem>
          items={faqs}
          onChange={set}
          noun="question"
          getTitle={(f) => f.question}
          getSubtitle={(f) => f.answer.slice(0, 70)}
          getSearchText={(f) => `${f.question} ${f.answer}`}
          create={() => ({ question: '', answer: '' })}
          renderForm={(f, update) => (
            <Grid>
              <TextField
                full
                label="Question"
                value={f.question}
                onChange={(question) => update({ question })}
              />
              <TextArea
                full
                rows={6}
                label="Answer"
                value={f.answer}
                onChange={(answer) => update({ answer })}
              />
            </Grid>
          )}
        />
      )}
    </BlockEditor>
  );
}

/* ─────────────── CV ─────────────── */
export function CvSection() {
  return (
    <BlockEditor
      block="cv"
      eyebrow="Portfolio"
      title="CV"
      lead="Upload your latest CV as a PDF. The CV button in the site menu will open it."
      viewPath="/cv"
    >
      {(cv, _set, patch) => (
        <Card>
          <Grid>
            <MediaField
              full
              kind="document"
              label="CV file (PDF, up to 20MB)"
              folder="cv"
              value={cv.url}
              onChange={(url) => patch({ url })}
              onUploaded={({ name }) =>
                patch({
                  fileName: name,
                  updatedLabel: new Date().toLocaleDateString('en-GB', {
                    month: 'long',
                    year: 'numeric',
                  }),
                })
              }
            />
            <TextField
              label="File name shown"
              value={cv.fileName}
              placeholder="Ethel-Ojo-CV.pdf"
              onChange={(fileName) => patch({ fileName })}
            />
            <TextField
              label="Last updated"
              value={cv.updatedLabel}
              placeholder="December 2026"
              onChange={(updatedLabel) => patch({ updatedLabel })}
            />
            {cv.url ? (
              <a
                className={cx(ui.btn, ui.ghost, ui.small)}
                href={cv.url}
                target="_blank"
                rel="noreferrer"
              >
                Open current CV <FiExternalLink />
              </a>
            ) : null}
          </Grid>
        </Card>
      )}
    </BlockEditor>
  );
}
