import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getBonusArea, getCategories, getCategory, getSpecialOffers } from '@/lib/api'
import type { BonusSection } from '@/lib/api'
import { buildItemListSchema, buildWebPageSchema, jsonLdScript, buildFaqSchema, SHARE_IMAGES } from '@/lib/seo'
import { COPY } from '@/constants/copy'
import { FAQ_ITEMS } from '@/constants/faq'
import CasinoCard, { CASINO_GRID } from '@/components/CasinoCard'
import BonusCategoryNav from '@/components/BonusCategoryNav'
import BonusTickets from '@/components/BonusTickets'
import CategoryNav from '@/components/CategoryNav'
import FaqGrid from '@/components/FaqGrid'
import SpecialOfferCard, { OFFER_GRID } from '@/components/SpecialOfferCard'
import type { Category } from '@shared/types/category'
import type { CasinoWithAttachment } from '@shared/types/casino'
import type { SpecialOffer } from '@shared/types/specialOffer'
import { SITE_URL } from '@/lib/config'
import { casinosHeading } from '@/lib/categories'

/** Offers shown per bonus type in the home page's Bonuses section — one row. */
const HOME_BONUSES_PER_CATEGORY = 3

/** The path's three marks — claim (a gift), spin (a turn), cash out (a note). Decoration. */
const PATH_ICONS = [
  <svg key="claim" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="8" width="18" height="13" rx="2" /><path d="M12 8v13M3 12h18M12 8c-2-4-6-4-6-1s6 1 6 1zm0 0c2-4 6-4 6-1s-6 1-6 1z" /></svg>,
  <svg key="spin" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></svg>,
  <svg key="cash" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="6" width="20" height="13" rx="2" /><circle cx="12" cy="12.5" r="2.5" /><path d="M6 10v5M18 10v5" /></svg>,
]

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME ?? ''
const YEAR = new Date().getFullYear()

type Props = { searchParams: Promise<{ category?: string; page?: string }> }

// Resolve the selected category (default = first/highest-priority) for the home casinos section.
async function resolveCategory(searchParams: Props['searchParams']) {
  const sp = await searchParams
  const categories = (await getCategories()).data
  const selected =
    sp.category && categories.some((c) => c.slug === sp.category) ? sp.category : categories[0]?.slug
  return { categories: categories as Category[], selected }
}

export async function generateMetadata(): Promise<Metadata> {
  const title = `${COPY.home.homeTitle} ${YEAR} | ${SITE_NAME}`
  const description = COPY.home.metaDescription
  return {
    title,
    description,
    alternates: { canonical: '/' },
    openGraph: { type: 'website', url: '/', siteName: SITE_NAME, title, description, images: SHARE_IMAGES },
    twitter: { card: 'summary_large_image', title, description, images: SHARE_IMAGES },
  }
}

export default async function HomePage({ searchParams }: Props) {
  /*
   * THE HOME PAGE HAS ONE PAGE, so `?page=2` is a page past the end.
   *
   * Nothing here is paginated (the full list is /casinos), yet `/?page=2` and
   * every other number a crawler guessed answered 200 with the whole home page
   * and an `index` robots tag: a duplicate of `/` at a URL of its own. A 404
   * says it is not a page at all, the rule every paginated listing here applies
   * past its last page. `?page=1` never reaches this: proxy.ts 301s it to `/`.
   */
  if (Math.max(1, Number((await searchParams).page) || 1) > 1) notFound()

  const { categories, selected } = await resolveCategory(searchParams)

  const [categoryRes, offersRes, anyOffersRes, bonusRes] = await Promise.allSettled([
    selected ? getCategory(selected) : Promise.resolve(null),
    getSpecialOffers(selected, 6),
    // Site-wide, unfiltered, limit 1 — just "does a visible offer exist at all?".
    // Runs alongside the others, so it costs no extra round-trip of latency, and
    // the public endpoint already excludes offers whose visibility is off.
    getSpecialOffers(undefined, 1),
    // The bonus TYPES: the chip row under the hero AND the per-type Bonuses
    // section further down, so each type brings its first
    // HOME_BONUSES_PER_CATEGORY offers (one full row of the three-up grid).
    // The chips only read names, marks and counts, which the server counts
    // over the unlimited set. allSettled means a site without the Bonus area
    // renders neither, and falls back to the plain Special offers grid.
    getBonusArea(HOME_BONUSES_PER_CATEGORY),
  ])

  // Empty when the site does not publish the Bonus area, or when the
  // request failed — the strip renders nothing either way.
  const bonusSections: BonusSection[] = bonusRes.status === 'fulfilled' ? bonusRes.value : []

  const catData =
    categoryRes.status === 'fulfilled' && categoryRes.value ? categoryRes.value.data : null
  const casinos: CasinoWithAttachment[] = catData?.casinos ?? []
  const activeCategory = catData?.category ?? null
  // "See More" is only an affordance when there is actually more: compare the
  // category's full count against the rows this page received, rather than
  // hard-coding the page size on both sides where the two could drift apart.
  const hasMoreCasinos = (catData?.meta?.total ?? 0) > casinos.length
  // Offers are already scoped to the selected category and capped by the backend (?category=&limit=).
  const topOffers: SpecialOffer[] = offersRes.status === 'fulfilled' ? offersRes.value.data : []

  // Whether ANY special offer is visible on this site. Drives the hero CTA:
  // a button leading to an empty page is worse than no button. On a failed
  // request this stays false, so the CTA hides rather than promising content
  // that may not be there.
  const anyOffersVisible: boolean =
    anyOffersRes.status === 'fulfilled' && anyOffersRes.value.data.length > 0

  // Organization schema is emitted site-wide from the root layout; the home
  // page only adds its page-specific ItemList of top casinos.
  //
  // The list is the SELECTED category, not the whole catalogue, so it is named
  // and addressed as that category — it previously claimed the generic name
  // "Top Casinos at <brand>" and pointed at /casinos, describing neither the
  // rows below it nor a URL that renders them.
  const listSchema = buildItemListSchema(
    activeCategory ? `${activeCategory.name} — ${COPY.home.topCasinosTitle}` : COPY.home.topCasinosTitle,
    selected ? `${SITE_URL}/categories/${selected}` : `${SITE_URL}/casinos`,
    casinos.map((c, i) => ({ position: i + 1, name: c.name, url: `${SITE_URL}/casinos/${c.slug}` })),
  )

  const graph = [
    buildWebPageSchema({
      // Mirrors the actual <title>. The previous "Best Online Casinos <year>"
      // was generic boilerplate shipped identically by the sibling domains and
      // matched neither this page's title nor its H1.
      name: `${COPY.home.homeTitle} ${YEAR}`,
      url: SITE_URL,
      description: COPY.home.metaDescription,
    }),
    listSchema,
    // Same array the section below renders — markup-only FAQ is a violation.
    buildFaqSchema(SITE_URL, FAQ_ITEMS),
  ]

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(graph) }} />

      <main>
        {/* Hero — the claim and the two ways in on the left; on the right a
            worked example of why a headline number is not a value. */}
        <section className="hero-glow relative overflow-hidden border-b border-line">
          <div className="relative mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-11 px-4 pb-12 pt-12 min-[61.25rem]:grid-cols-2 min-[61.25rem]:pb-14 min-[61.25rem]:pt-16">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-line-soft bg-surface px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-brand">
                {COPY.home.heroEyebrow}
              </p>
              <h1 className="mt-5 font-display text-[40px] font-extrabold leading-[1.02] text-balance text-ink sm:text-[clamp(40px,5.8vw,74px)]">
                {COPY.home.heroHeadline} <span className="gold-text">{COPY.home.heroHighlight}</span>
              </h1>
              <p className="mt-[22px] max-w-[520px] text-lg text-ink-soft">{COPY.home.heroSubtitle}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/casinos" className="btn-g min-h-12 px-6 text-[15px]">
                  {COPY.home.featuredCasinos}
                </Link>
                {anyOffersVisible && (
                  <Link href="/special-offers" className="btn-o min-h-12 px-6 text-[15px]">
                    {COPY.home.specialOffers}
                  </Link>
                )}
              </div>
            </div>

            <aside aria-labelledby="compare-heading" className="rounded-[26px] border border-line-soft bg-paper p-[18px] sm:p-[22px]">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 id="compare-heading" className="font-display text-xl font-bold text-ink">{COPY.home.compareTitle}</h2>
                <span className="rounded-full border border-line-soft px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-muted">{COPY.home.compareNote}</span>
              </div>
              <p className="mt-1 text-sm text-ink-soft">{COPY.home.compareIntro}</p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {COPY.home.compareOffers.map((example, i) => {
                  const better = i === 1
                  return (
                    <div
                      key={example.tag}
                      className={`rounded-[18px] border-[1.5px] p-4 ${better ? 'border-brand bg-[linear-gradient(160deg,rgba(233,185,73,0.12),var(--color-surface)_60%)]' : 'border-line-soft bg-surface'}`}
                    >
                      <span className={`inline-block rounded-full px-[9px] py-[3px] text-[11px] font-extrabold uppercase tracking-[0.1em] ${better ? 'gold-fill text-brand-ink' : 'bg-rose-tint text-accent'}`}>
                        {example.tag}
                      </span>
                      <p className="mt-2.5 font-display text-[clamp(30px,3.6vw,40px)] font-extrabold leading-none text-ink">
                        {example.headline}
                        <small className="mt-1 block font-sans text-[13px] font-semibold tracking-normal text-ink-soft">{example.caption}</small>
                      </p>
                      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-2.5 gap-y-1.5 text-sm">
                        {example.terms.map((term) => (
                          <div key={term.label} className="contents">
                            <dt className="text-muted">{term.label}</dt>
                            <dd className="text-right font-bold text-ink">{term.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )
                })}
              </div>
              <p className="mt-3.5 flex items-start gap-3 rounded-[14px] bg-raise p-3.5 text-sm leading-normal text-ink">
                <span aria-hidden className="gold-text text-lg font-extrabold">★</span>
                <span>
                  <b className="text-brand-dark">{COPY.home.compareVerdictLead}</b> {COPY.home.compareVerdict}
                </span>
              </p>
            </aside>
          </div>
        </section>

        {/* The ranking — category filters, then the casinos as gold-edged cards. */}
        <section className="py-14 sm:py-[72px]" aria-labelledby="top-casinos-heading">
          <div className="mx-auto max-w-[1200px] px-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand">{COPY.home.rankingLabel}</p>
            <h2 id="top-casinos-heading" className="mt-2.5 font-display text-[30px] font-bold leading-[1.04] text-ink sm:text-[clamp(30px,4.2vw,50px)]">
              {COPY.home.topCasinosTitle}
            </h2>
            <p className="mt-3 max-w-[540px] text-ink-soft">{COPY.home.topCasinosSubtitle}</p>

            {categories.length > 0 && selected && (
              <div className="mt-6">
                <CategoryNav categories={categories} selected={selected} />
              </div>
            )}

            {casinos.length === 0 ? (
              <p className="mt-6 rounded-[18px] border border-dashed border-line bg-paper p-10 text-center text-muted">
                {COPY.casinos.noResults}
              </p>
            ) : (
              <ol className={`mt-7 ${CASINO_GRID}`}>
                {casinos.map((casino, i) => (
                  <CasinoCard key={casino.id} casino={casino} rank={i + 1} />
                ))}
              </ol>
            )}

            {activeCategory && hasMoreCasinos && (
              <div className="mt-6 flex justify-center">
                <Link href={`/categories/${selected}`} className="btn-o min-h-12 px-6 text-[15px]">
                  See more casinos<span className="sr-only"> — {casinosHeading(activeCategory.name)}</span> <span aria-hidden>→</span>
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Bonus types as coins. Renders nothing without a Bonus area. */}
        {bonusSections.length > 0 && (
          <section className="pb-14 sm:pb-[72px]">
            <div className="mx-auto max-w-[1200px] px-4">
              <BonusCategoryNav sections={bonusSections} />
            </div>
          </section>
        )}

        {/* How we test a spin offer — claim → spin → cash out, three dots on a
            dashed gold line (vertical while the steps stack). */}
        <section className="border-y border-line bg-paper py-14 sm:py-[72px]" aria-labelledby="method-heading">
          <div className="mx-auto max-w-[1200px] px-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand">{COPY.home.methodLabel}</p>
            <h2 id="method-heading" className="mt-2.5 font-display text-[30px] font-bold leading-[1.04] text-ink sm:text-[clamp(30px,4.2vw,50px)]">
              {COPY.home.methodTitle}
            </h2>
            <p className="mt-3 max-w-[540px] text-ink-soft">{COPY.home.methodSubtitle}</p>
            <ol className="path relative mt-[34px] grid grid-cols-1 gap-7 min-[61.25rem]:grid-cols-3 min-[61.25rem]:gap-0">
              {COPY.home.methodSteps.map((step, i) => (
                <li
                  key={step.kicker}
                  className="relative grid grid-cols-[60px_minmax(0,1fr)] items-start gap-x-4 gap-y-1 min-[61.25rem]:flex min-[61.25rem]:flex-col min-[61.25rem]:items-center min-[61.25rem]:px-[18px] min-[61.25rem]:text-center"
                >
                  <span aria-hidden className="relative z-[1] row-span-3 flex h-[60px] w-[60px] items-center justify-center rounded-full border-2 border-brand bg-cream text-brand">
                    {PATH_ICONS[i]}
                  </span>
                  <p className="mt-1 text-xs font-extrabold uppercase tracking-[0.14em] text-brand min-[61.25rem]:mt-3.5">{step.kicker}</p>
                  <h3 className="font-display text-[22px] font-bold text-ink min-[61.25rem]:mt-1.5">{step.title}</h3>
                  <p className="text-[15px] text-ink-soft min-[61.25rem]:mt-2.5 min-[61.25rem]:max-w-[340px]">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Bonuses — a group of tickets per type, built from the same
            getBonusArea payload as the coins and the menus. A site without
            the Bonus area keeps the flat grid below. */}
        {bonusSections.length > 0 ? (
          <section className="py-14 sm:py-[72px]" aria-labelledby="bonus-heading">
            <div className="mx-auto max-w-[1200px] px-4">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 id="bonus-heading" className="font-display text-[30px] font-bold leading-[1.04] text-ink sm:text-[clamp(30px,4.2vw,50px)]">
                  {COPY.home.bonus}
                </h2>
                <Link href="/special-offers" className="-my-3 inline-flex min-h-11 items-center py-3 font-bold text-brand transition-colors hover:text-brand-dark">
                  {COPY.home.viewAll}<span className="sr-only"> bonuses</span> <span aria-hidden className="ml-1">→</span>
                </Link>
              </div>
              <BonusTickets sections={bonusSections} />
            </div>
          </section>
        ) : topOffers.length > 0 && (
          <section className="py-14 sm:py-[72px]" aria-labelledby="offers-heading">
            <div className="mx-auto max-w-[1200px] px-4">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 id="offers-heading" className="font-display text-[30px] font-bold leading-[1.04] text-ink sm:text-[clamp(30px,4.2vw,50px)]">
                  {COPY.home.specialOffers}
                </h2>
                <Link href="/special-offers" className="-my-3 inline-flex min-h-11 items-center py-3 font-bold text-brand transition-colors hover:text-brand-dark">
                  {COPY.home.viewAll}<span className="sr-only"> special offers</span> <span aria-hidden className="ml-1">→</span>
                </Link>
              </div>
              <div className={`mt-6 ${OFFER_GRID}`}>
                {topOffers.map((offer) => (
                  <SpecialOfferCard key={offer.id} offer={offer} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* FAQ — two columns of question cards. Every answer is in the HTML,
            which the FAQPage schema above requires. */}
        <section className={bonusSections.length > 0 || topOffers.length > 0 ? '' : 'pt-14 sm:pt-[72px]'} aria-labelledby="faq-heading">
          <div className="mx-auto max-w-[1200px] px-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand">{COPY.home.faqLabel}</p>
            <h2 id="faq-heading" className="mt-2.5 font-display text-[30px] font-bold leading-[1.04] text-ink sm:text-[clamp(30px,4.2vw,50px)]">
              {COPY.home.faqTitle}
            </h2>
            <FaqGrid items={FAQ_ITEMS} />
          </div>
        </section>
      </main>
    </>
  )
}
