import Image from 'next/image'
import Link from 'next/link'
import { resolveImageUrl } from '@/lib/images'
import type { SpecialOffer } from '@shared/types/specialOffer'

/**
 * The bonus type whose cards carry a Claim button.
 *
 * WHY A TYPE AND NOT THE LINK. Claim used to appear on any offer that happened
 * to carry an affiliate URL, which made the card's primary action a property of
 * the data rather than an editorial decision: filing a bonus under "Free Spins"
 * or "Cashback" still produced a Claim button, because those offers have links
 * too. Claim now means one thing — this is a Special Offer — and whether the
 * offer has a link of its own no longer decides it.
 */
export const CLAIMABLE_BONUS_CATEGORY = 'special-offers'

/** The grid the tickets sit in — the mockup's `.tks`: 3 / 2 / 1 across. */
export const OFFER_GRID = 'grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3'

/** Up to two initials, for a casino with no logo artwork. */
function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

/**
 * An offer as a perforated ticket — `.tk` in sites/goldenspinhq-redesign.html:
 * a stub with the casino's logo behind a dashed tear line, then whose offer it
 * is, its name, the amount in pale gold and the way in. The whole ticket opens
 * the offer (the title link is stretched over it) and its edge turns gold on
 * hover; a Claim button sits above that layer.
 *
 * Claim belongs to the Special Offers bonus type and to nothing else:
 *   Special Offers + link   →  Claim → the casino (the ticket itself is the
 *                              way to the details)
 *   Special Offers, NO link →  Claim → the offer's own page
 *   any other bonus type    →  "Details →"
 *
 * `logo` lets a casino page pass its own logo: the offers it lists arrive
 * without their casino attached. `heading` is the title's level — `h3` in a
 * plain grid, `h4` under a bonus group's `h3`.
 */
export default function SpecialOfferCard({
  offer,
  logo: logoOverride,
  heading: Heading = 'h3',
}: {
  offer: SpecialOffer
  logo?: string | null
  heading?: 'h3' | 'h4'
}) {
  const logo = logoOverride ?? resolveImageUrl(offer.casino?.image_path ?? offer.image_path)
  const kicker = offer.casino?.name ?? offer.bonus_category_name ?? ''

  // Claim is a property of the bonus TYPE, not of whether a link happens
  // to be filled in. See CLAIMABLE_BONUS_CATEGORY.
  const claimable = offer.bonus_category_slug === CLAIMABLE_BONUS_CATEGORY

  return (
    <article className="tk relative grid grid-cols-[72px_minmax(0,1fr)] overflow-hidden rounded-[18px] border-[1.5px] border-line bg-paper">
      <span aria-hidden className="flex items-center justify-center border-r-2 border-dashed border-line-soft bg-surface p-2.5">
        <span className="flex h-[52px] w-[52px] items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 text-xs font-extrabold text-cream">
          {logo ? (
            <Image src={logo} alt="" width={104} height={104} sizes="52px" className="h-full w-full object-contain" />
          ) : (
            initials(kicker || offer.title)
          )}
        </span>
      </span>
      <div className="flex min-w-0 flex-col gap-[3px] px-4 py-3.5">
        {kicker && <p className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-muted">{kicker}</p>}
        <Heading className="text-[15px] font-bold leading-[1.3] text-ink [overflow-wrap:anywhere]">
          <Link href={`/special-offers/${offer.slug}`} className="after:absolute after:inset-0 after:rounded-[18px] after:content-['']">
            {offer.title}
          </Link>
        </Heading>
        {offer.bonuses && <p className="text-sm font-bold leading-[1.35] text-brand-dark [overflow-wrap:anywhere]">{offer.bonuses}</p>}
        <span className="text-[13px] leading-none tracking-[1px] text-gold" role="img" aria-label={`${offer.rating} out of 5`}>
          {'★'.repeat(offer.rating)}
          <span className="text-line-soft" aria-hidden>{'★'.repeat(5 - offer.rating)}</span>
        </span>
        <div className="relative z-10 mt-1.5 flex items-center gap-3">
          {claimable ? (
            offer.affiliate_url ? (
              <a href={offer.affiliate_url} target="_blank" rel="nofollow sponsored noopener" className="btn-g min-h-11 px-5 text-sm">Claim</a>
            ) : (
              // No affiliate URL of its own: the offer's page is the only place
              // that can lead to the operator. An internal link, so no sponsored rel.
              <Link href={`/special-offers/${offer.slug}`} className="btn-g min-h-11 px-5 text-sm">Claim</Link>
            )
          ) : (
            <span aria-hidden className="text-[13px] font-bold text-brand">Details →</span>
          )}
        </div>
      </div>
    </article>
  )
}
