import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { NewsletterSubscribeBox } from '@/components/NewsletterSubscribeBox';
import { listRecipes, getSettings } from '@/lib/queries';
import { duration } from '@/lib/format';
import styles from './home.module.css';

export const dynamic = 'force-dynamic';

// The front page is recipes only for now. Thoughts still live at /thoughts
// (and in the nav) — they're just not featured here while none are being written.
export default async function HomePage() {
  const [recipes, settings] = await Promise.all([listRecipes(), getSettings()]);

  return (
    <>
      <SiteHeader variant="home" tagline={settings.tagline} />

      <main className="shell">
        <section className={styles.recipes}>
          <div className="sectionMark">
            <span className="hand">recipes</span>
          </div>

          {recipes.length === 0 ? (
            <p className={styles.empty}>The cupboard is bare so far.</p>
          ) : (
            <div className={styles.recipeGrid}>
              {recipes.map((recipe) => (
                <Link key={recipe.id} href={`/recipes/${recipe.slug}`} className={styles.card}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className={styles.thumb} src={recipe.heroImage ?? '/placeholder.svg'} alt="" />
                  <div className={styles.cardTitle}>{recipe.title}</div>
                  <div className={styles.cardMeta}>
                    {duration(recipe.totalMinutes)} · serves {recipe.baseServings}
                  </div>
                </Link>
              ))}
            </div>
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
