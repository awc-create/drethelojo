'use client';

import { useState } from 'react';
import styles from './Faq.module.scss';
import { useContent } from '@/components/content/ContentProvider';

export default function FaqClient() {
  const faqs = useContent('faq').filter((f) => f.question.trim());
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <div className={styles.wrapper}>
      <h1>Frequently Asked Questions</h1>
      {faqs.length ? (
        <div className={styles.accordion}>
          {faqs.map((item, index) => (
            <div key={index} className={styles.item}>
              <button
                className={styles.question}
                onClick={() => toggle(index)}
                aria-expanded={openIndex === index}
              >
                {item.question}
                <span className={styles.icon}>{openIndex === index ? '−' : '+'}</span>
              </button>
              <div className={`${styles.answer} ${openIndex === index ? styles.open : ''}`}>
                <p>{item.answer}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p>Questions and answers are coming soon.</p>
      )}
    </div>
  );
}
