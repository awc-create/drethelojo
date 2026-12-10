// src/components/home/hero/Hero.tsx
'use client';

import Image from 'next/image';
import Link from 'next/link';
import styles from './Hero.module.scss';
import { useContent } from '@/components/content/ContentProvider';

export default function Hero() {
  const hero = useContent('hero');

  return (
    <section className={styles.hero} aria-label="Hero">
      <div className={styles.shell}>
        <div className={styles.card}>
          <div className={styles.grid}>
            {/* LEFT */}
            <div className={styles.copy}>
              {hero.kicker ? <p className={styles.kicker}>{hero.kicker}</p> : null}

              <h1 className={styles.name}>{hero.name}</h1>

              {hero.headline ? <p className={styles.headline}>{hero.headline}</p> : null}

              {hero.sub ? <p className={styles.sub}>{hero.sub}</p> : null}

              <div className={styles.ctas}>
                {hero.primaryCta.label ? (
                  <Link href={hero.primaryCta.href || '/'} className={styles.primary}>
                    {hero.primaryCta.label}
                  </Link>
                ) : null}
                {hero.secondaryCta.label ? (
                  <Link href={hero.secondaryCta.href || '/'} className={styles.secondary}>
                    {hero.secondaryCta.label}
                  </Link>
                ) : null}
              </div>

              {hero.chips.length ? (
                <div className={styles.chips} aria-label="Highlights">
                  {hero.chips.map((chip) => (
                    <span key={chip} className={styles.chip}>
                      {chip}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            {/* RIGHT */}
            <div className={styles.visual}>
              {hero.image ? (
                <div className={styles.portraitFrame}>
                  <Image
                    src={hero.image}
                    alt={hero.imageAlt || hero.name}
                    fill
                    priority
                    sizes="(max-width: 900px) 92vw, 46vw"
                    className={styles.portrait}
                  />
                </div>
              ) : null}

              {/* optional subtle top lines like the mock */}
              <div className={styles.topLines} aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
