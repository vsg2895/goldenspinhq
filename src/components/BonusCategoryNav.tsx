import Link from 'next/link'
import { resolveImageUrl } from '@/lib/images'
import { COPY } from '@/constants/copy'
import type { BonusSection } from '@/lib/api'

/**
 * The catch-all heading, which the coins deliberately leave out.
 *
 * Every offer not filed under a real type lands under "Special Offers", so it
 * is not a type at all — it is the whole area, already reachable from the nav
 * and the offers page. Hidden here rather than in the admin: the admin's
 * "Shown" switch would also remove it from the menu and the sections.
 */
const CATCH_ALL_SLUG = 'special-offers'

/** Coin diameters in px: the smallest type's coin and the extra the largest gets. */
const COIN_MIN = 64
const COIN_GROWTH = 56

/**
 * "Spin Offers By Type", from sites/goldenspinhq-redesign.html (`.coins`): one
 * polished gold coin per bonus type, its size following its number of offers,
 * the count on its face and the type's name under it. Hover lifts and tilts the
 * coin (globals.css). Each coin opens that type's own page.
 *
 * The counts are the SITE's — active, claimable, owned by a casino attached
 * here — resolved server-side, so a coin never promises more than its page
 * has. Renders nothing when the site has no Bonus area or every type is empty.
 */
export default function BonusCategoryNav({ sections }: { sections: BonusSection[] }) {
  const types = sections.filter((section) => section.slug !== CATCH_ALL_SLUG)
  if (types.length === 0) return null

  const max = Math.max(...types.map((section) => section.offers_count), 1)

  return (
    <nav aria-labelledby="bonus-types-heading">
      <h2 id="bonus-types-heading" className="font-display text-[30px] font-bold leading-[1.04] text-ink sm:text-[clamp(30px,4.2vw,50px)]">
        {COPY.home.bonusTypesTitle}
      </h2>
      <ul className="mt-[34px] grid grid-cols-3 items-end gap-x-3 gap-y-7 sm:flex sm:flex-wrap sm:justify-between" role="list">
        {types.map((section) => {
          const size = Math.round(COIN_MIN + (COIN_GROWTH * section.offers_count) / max)
          const label = section.offers_count === 1 ? COPY.bonusCategory.countOne : COPY.bonusCategory.countMany
          return (
            <li key={section.id} className="min-w-0 sm:flex-[1_1_120px]">
              <Link href={`/bonuses/${section.slug}`} className="coin flex w-full flex-col items-center gap-3 rounded-xl text-center text-ink">
                <span
                  aria-hidden
                  className="coin-face gold-fill flex aspect-square max-w-full items-center justify-center rounded-full font-display font-extrabold text-brand-ink"
                  // Never wider than its column: on a phone three coins share
                  // the row, and the largest would otherwise spill past it.
                  style={{ width: `min(${size}px, 100%)`, fontSize: `min(${Math.round(size * 0.36)}px, 9vw)` }}
                >
                  {section.offers_count}
                </span>
                <span className="text-[15px] font-bold leading-tight [overflow-wrap:anywhere]">
                  {/* The type's own icon, as in the Bonus menu. A plain <img>: next/image
                      refuses SVG. alt="" because the label names it. */}
                  {section.icon_path && (
                    <img src={resolveImageUrl(section.icon_path)!} alt="" width={18} height={18} className="mr-1.5 inline-block h-[18px] w-[18px] align-[-3px]" />
                  )}
                  {section.name}
                  <small className="mt-0.5 block text-xs font-semibold text-muted">
                    {section.offers_count} {label}
                  </small>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
