import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { NewsletterSubscribeBox } from '@/components/NewsletterSubscribeBox';
import { listRecipes, getSettings } from '@/lib/queries';
import styles from './home.module.css';

export const dynamic = 'force-dynamic';

const TALL_STAR = 'M12 0C12.7 11 14.5 15.6 24 17 14.5 18.4 12.7 24 12 36 11.3 24 9.5 18.4 0 17 9.5 15.6 11.3 11 12 0Z';
const BURST_STAR =
  'M20 0 22.3 20.4 30 16 25.2 23.6 40 26 25.2 28.4 30 36 22.3 31.6 20 64 17.7 31.6 10 36 14.8 28.4 0 26 14.8 23.6 10 16 17.7 20.4Z';

/** The stars and dots that pop out around the latest-recipe card. Decorative only. */
function Sparkles() {
  return (
    <span className={styles.sparkles} aria-hidden="true">
      <svg className={styles.sparkBurst} viewBox="0 0 40 64"><path d={BURST_STAR} /></svg>
      <svg className={styles.sparkTallA} viewBox="0 0 24 36"><path d={TALL_STAR} /></svg>
      <svg className={styles.sparkTallB} viewBox="0 0 24 36"><path d={TALL_STAR} /></svg>
      <svg className={styles.sparkTallC} viewBox="0 0 24 36"><path d={TALL_STAR} /></svg>
      <svg className={styles.sparkDotA} viewBox="0 0 10 10"><circle cx="5" cy="5" r="5" /></svg>
      <svg className={styles.sparkDotB} viewBox="0 0 10 10"><circle cx="5" cy="5" r="5" /></svg>
      <svg className={styles.sparkDotC} viewBox="0 0 10 10"><circle cx="5" cy="5" r="5" /></svg>
    </span>
  );
}

// The front page features the newest recipe only, for now. Thoughts still
// live at /thoughts (and in the nav) — they're just not shown here while none
// are being written.
export default async function HomePage() {
  const [[latest], settings] = await Promise.all([listRecipes(1), getSettings()]);

  return (
    <>
      <SiteHeader variant="home" tagline={settings.tagline} />

      <main className="shell">
        <section className={styles.latest}>
          <div className="sectionMark">
            <span className="hand">latest recipe!</span>
          </div>

          {!latest ? (
            <p className={styles.empty}>The cupboard is bare so far.</p>
          ) : (
            <Link href={`/recipes/${latest.slug}`} className={styles.feature}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={styles.featurePhoto} src={latest.heroImage ?? '/placeholder.svg'} alt="" />
              <div className={styles.featureBox}>
                <Sparkles />
                <h2 className={styles.featureTitle}>{latest.title}</h2>
                {latest.intro && <p className={styles.featureIntro}>{latest.intro}</p>}
              </div>
            </Link>
          )}

          <Link href="/recipes" className={styles.more}>
            the whole cupboard →
          </Link>
        </section>
      </main>

      <SiteFooter note={settings.footerNote} subscribeSlot={<NewsletterSubscribeBox />} />
    </>
  );
}
