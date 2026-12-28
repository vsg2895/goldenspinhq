import Image from 'next/image'
import Link from 'next/link'
import { resolveImageUrl } from '@/lib/images'
import { COPY } from '@/constants/copy'
import type { CasinoWithAttachment } from '@shared/types/casino'

function Stars({ rating }: { rating: number }) {
  // `Math.round` rather than a partial star: the ratings are whole or half
  // numbers and a half-filled glyph at 18px reads as a rendering fault. The
  // exact figure is printed beside it either way.
  const filled = Math.round(rating)

  return (
    <span
      className="inline-flex items-center tracking-[1px] text-base leading-none"
      role="img"
      aria-label={`Rated ${rating} out of 5`}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={i < filled ? 'text-gold' : 'text-line-soft'} aria-hidden>
          ★
        </span>
      ))}
    </span>
  )
}

/** The grid the cards sit in — the mockup's `.cgrid`: 3 / 2 / 1 across. */
export const CASINO_GRID = 'grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3'

/** The gift mark on the bonus plate. Decoration. */
function GiftIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
      <rect x="3" y="8" width="18" height="13" rx="2" />
      <path d="M12 8v13M3 12h18M12 8c-2-4-6-4-6-1s6 1 6 1zm0 0c2-4 6-4 6-1s-6 1-6 1z" />
    </svg>
  )
}

/**
 * A casino as a gold-edged card — `.cc` in sites/goldenspinhq-redesign.html:
 * the logo raised on a gold glow, the first region it accepts, the name and
 * rating, the bonus on a dashed gold plate, and the two actions. On hover or
 * keyboard focus the hairline frame turns to polished gold and the card lifts
 * (globals.css).
 *
 * NO RANK BADGE. The mockup pins "#1", "#2"… to each card; the network rule is
 * that no casino card shows a rank — the `<ol>` order is the ranking. `rank`
 * is still accepted so callers did not have to change. The chip is real
 * attached data (`countries`), with a count for the rest.
 */
export default function CasinoCard({
  casino,
}: {
  casino: CasinoWithAttachment
  rank?: number
}) {
  // The casino's "Image" (logo), NOT the wide "Banner Image" used big on the
  // casino page. Falls back to the banner if there is no Image.
  const image = resolveImageUrl(casino.image_path ?? casino.banner_image)

  const regions = casino.countries ?? []
  const firstRegion = regions[0]

  return (
    <li className="cc rounded-3xl p-[1.5px]">
      <div className="flex h-full flex-col overflow-hidden rounded-[22.5px] bg-[linear-gradient(180deg,var(--color-surface)_0%,var(--color-paper)_55%)]">
        <div className="cc-stage relative flex justify-center px-5 pb-[18px] pt-[22px]">
          {firstRegion && (
            <span className="absolute right-4 top-4 rounded-full bg-win-bg px-[9px] py-[3px] text-xs font-bold text-win">
              {firstRegion.name}
              {regions.length > 1 && <> +{regions.length - 1}<span className="sr-only"> more regions</span></>}
            </span>
          )}
          {/* The logo plate. WHITE: operator logos arrive with their own white
              ground baked in. The image fills the plate (contained), so a small
              logo file is never drawn smaller than its box. */}
          <div className="cc-logo mt-[22px] flex h-[92px] w-[150px] items-center justify-center overflow-hidden rounded-[18px] bg-white p-2.5 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.6)]">
            {image ? (
              <Image src={image} alt={`${casino.name} logo`} width={300} height={184} sizes="150px" className="h-full w-full object-contain" />
            ) : (
              <span className="text-center text-base font-extrabold text-cream [overflow-wrap:anywhere]">{casino.name}</span>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-3 px-[22px] pb-[22px] pt-1 text-center">
          <h3 className="font-display text-2xl font-bold leading-[1.1] text-ink [overflow-wrap:anywhere]">{casino.name}</h3>
          <p className="-mt-1 flex items-center justify-center gap-2 text-sm font-semibold text-ink-soft">
            <Stars rating={casino.rating} />
            <span className="tabular-nums">{casino.rating.toFixed(1)}</span>
          </p>

          {casino.bonuses && (
            <div className="flex items-center gap-3 rounded-2xl border border-dashed border-brand/45 bg-brand-tint px-3.5 py-3 text-left">
              <span className="gold-fill flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl text-brand-ink">
                <GiftIcon />
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-brand">{COPY.casinos.headlineOffer}</span>
                <span className="block font-display text-base font-bold leading-[1.3] text-ink [overflow-wrap:anywhere]">{casino.bonuses}</span>
              </span>
            </div>
          )}

          <div className="mt-auto flex flex-col gap-2 pt-1">
            <a
              href={casino.attachment.affiliate_url}
              target="_blank"
              rel="nofollow sponsored noopener"
              className="btn-g min-h-[46px] w-full px-5 text-[15px]"
            >
              {COPY.casinos.visitCasino}
            </a>
            <Link href={`/casinos/${casino.slug}`} className="btn-o min-h-[46px] w-full px-5 text-[15px]">
              {COPY.casinos.readReview}
            </Link>
          </div>
        </div>
      </div>
    </li>
  )
}
