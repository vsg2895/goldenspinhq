import Link from 'next/link'
import { COPY } from '@/constants/copy'
import SpecialOfferCard, { OFFER_GRID } from '@/components/SpecialOfferCard'
import type { BonusSection } from '@/lib/api'

/**
 * The home page's Bonuses, from sites/goldenspinhq-redesign.html
 * (`.tk-group`): one group per bonus type — its name and count, a link to its
 * own page — over that type's offers as tickets.
 *
 * Every type's offers are in the server HTML, and each group keeps the
 * `#bonus-<slug>` anchor every site's home page exposes.
 */
export default function BonusTickets({ sections }: { sections: BonusSection[] }) {
  if (sections.length === 0) return null

  return (
    <div>
      {sections.map((section) => {
        const label = section.offers_count === 1 ? COPY.bonusCategory.countOne : COPY.bonusCategory.countMany
        return (
          <section key={section.id} id={`bonus-${section.slug}`} aria-labelledby={`bonus-${section.slug}-heading`} className="mt-[30px] scroll-mt-24">
            <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-3">
              <h3 id={`bonus-${section.slug}-heading`} className="font-display text-2xl font-bold text-ink">
                {section.name}
                <small className="ml-2.5 font-sans text-[13px] font-semibold tracking-normal text-muted">
                  {section.offers.length < section.offers_count
                    ? `Showing ${section.offers.length} of ${section.offers_count}`
                    : `${section.offers_count} ${label}`}
                </small>
              </h3>
              <Link href={`/bonuses/${section.slug}`} className="-my-3 inline-flex min-h-11 items-center py-3 text-sm font-bold text-brand transition-colors hover:text-brand-dark">
                {COPY.home.seeMore}<span className="sr-only"> {section.name}</span> <span aria-hidden className="ml-1">→</span>
              </Link>
            </div>
            {section.description && <p className="mb-3.5 text-sm text-ink-soft">{section.description}</p>}
            <div className={OFFER_GRID}>
              {section.offers.map((offer) => <SpecialOfferCard key={offer.id} offer={offer} heading="h4" />)}
            </div>
          </section>
        )
      })}
    </div>
  )
}
