import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { NewsletterSubscribeBox } from '@/components/NewsletterSubscribeBox';
import { listRecipes, getSettings } from '@/lib/queries';
import { duration } from '@/lib/format';
import styles from './home.module.css';

export const dynamic = 'force-dynamic';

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
                <h2 className={styles.featureTitle}>{latest.title}</h2>
                {latest.intro && <p className={styles.featureIntro}>{latest.intro}</p>}
                <div className={styles.featureMeta}>
                  {duration(latest.totalMinutes)} · serves {latest.baseServings}
                </div>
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
