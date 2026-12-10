'use client';

import Image from 'next/image';
import dynamic from 'next/dynamic';
import styles from './About.module.scss';
import { useContent } from '@/components/content/ContentProvider';
import developerAnim from '@/assets/lottie/developer.json';

const Lottie = dynamic(() => import('lottie-react'), { ssr: false });

export default function AboutClient() {
  const about = useContent('about');

  return (
    <div className={styles.wrapper}>
      <div className={styles.left}>
        <h1>{about.title}</h1>
        {about.body.filter(Boolean).map((para, i) => (
          <p key={i}>{para}</p>
        ))}
        {about.highlights.length ? (
          <ul>
            {about.highlights.filter(Boolean).map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className={styles.right}>
        {about.image ? (
          <div style={{ position: 'relative', width: '100%', maxWidth: 420, aspectRatio: '4 / 5' }}>
            <Image
              src={about.image}
              alt={about.imageAlt || 'Dr Ethel Ojo'}
              fill
              sizes="(max-width: 900px) 90vw, 420px"
              style={{ objectFit: 'cover', borderRadius: 24 }}
            />
          </div>
        ) : (
          <Lottie animationData={developerAnim} loop autoplay style={{ height: 300 }} />
        )}
      </div>
    </div>
  );
}
