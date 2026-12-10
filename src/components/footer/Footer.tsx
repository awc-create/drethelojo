'use client';

import Link from 'next/link';
import type { IconType } from 'react-icons';
import {
  FaFacebookF,
  FaGlobe,
  FaInstagram,
  FaLinkedinIn,
  FaRegEnvelope,
  FaXTwitter,
  FaYoutube,
} from 'react-icons/fa6';
import { SiGooglescholar, SiOrcid, SiResearchgate } from 'react-icons/si';
import styles from './Footer.module.scss';
import { useContent } from '@/components/content/ContentProvider';
import { SOCIAL_PLATFORMS, type SocialPlatform } from '@/content/footer';

const ICONS: Record<SocialPlatform, IconType> = {
  linkedin: FaLinkedinIn,
  x: FaXTwitter,
  instagram: FaInstagram,
  facebook: FaFacebookF,
  youtube: FaYoutube,
  scholar: SiGooglescholar,
  orcid: SiOrcid,
  researchgate: SiResearchgate,
  email: FaRegEnvelope,
  website: FaGlobe,
};

function hrefFor(platform: SocialPlatform, href: string) {
  if (platform === 'email' && !href.startsWith('mailto:')) return `mailto:${href}`;
  return href;
}

const Footer: React.FC = () => {
  const footer = useContent('footer');
  const socials = footer.socials.filter((s) => s.href.trim());

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        {/* Footer Navigation Links */}
        <nav className={styles.footerLinks}>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/terms-of-service">Terms of Service</Link>
          <Link href="/faq">FAQs</Link>
          <Link href="/contact">Contact</Link>
        </nav>

        {/* Social Icons (managed in the admin panel) */}
        {socials.length ? (
          <div className={styles.socialIcons}>
            {socials.map(({ platform, href }, i) => {
              const Icon = ICONS[platform] ?? FaGlobe;
              const label = SOCIAL_PLATFORMS.find((p) => p.value === platform)?.label ?? platform;
              const external = platform !== 'email';
              return (
                <a
                  key={`${platform}-${i}`}
                  href={hrefFor(platform, href)}
                  aria-label={label}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  <Icon />
                </a>
              );
            })}
          </div>
        ) : null}

        {/* Copyright */}
        <p className={styles.copyright}>
          &copy; {new Date().getFullYear()} {footer.ownerName}. All rights reserved.
        </p>

        {/* Credit */}
        <p className={styles.credit}>
          Website created by{' '}
          <a href="https://adaptiveworks.net" target="_blank" rel="noopener noreferrer">
            AWC
          </a>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
