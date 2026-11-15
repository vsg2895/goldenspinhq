'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { resolveImageUrl } from '@/lib/images'
import { COPY } from '@/constants/copy'
import type { SpecialOffer } from '@shared/types/specialOffer'

const PER_PAGE = 4

/**
 * A casino's attached special offers, shown 4 at a time with the total count —
 * the mockup's offers at this casino (sites/goldenspinhq-redesign.html): link
 * tickets (`.tk`) with the casino's logo on the stub, the bonus type, the offer
 * and its amount. When there are more
 * than 4, client-side pagination pages through them (the offers already arrive
 * with the casino, so no extra fetch is needed).
 *
 * `logo` is the casino's own: the offers listed here arrive without their
 * casino attached, and every one of them is this casino's.
 */
export default function CasinoSpecialOffers({ offers, logo }: { offers: SpecialOffer[]; logo?: string | null }) {
  const [page, setPage] = useState(0)

  // The API may serialize an empty relation as {} rather than []; guard for it
  // so a casino with no offers doesn't crash (offers.slice is not a function).
  const list = Array.isArray(offers) ? offers : []
  const total = list.length
  if (total === 0) return null

  const pageCount = Math.ceil(total / PER_PAGE)
  const start = page * PER_PAGE
  const visible = list.slice(start, start + PER_PAGE)

  return (
    <section className="mt-11">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h2 className="min-w-0 font-display text-[26px] font-bold leading-tight text-ink sm:text-[clamp(26px,3vw,36px)]">
          {COPY.casinos.offersHeading} <span className="font-sans text-lg font-semibold text-faint">({total})</span>
        </h2>
        {pageCount > 1 && (
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              aria-label="Previous offers"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-[1.5px] border-line-soft text-ink transition-colors hover:border-brand hover:text-brand disabled:opacity-40 disabled:hover:border-line-soft disabled:hover:text-ink"
            >
              ←
            </button>
            {/* `whitespace-nowrap`, and it is load-bearing: in a flex row next
                to a heading this is three tokens ("1", "/", "2"), and a long
                heading squeezed it into three stacked lines between the two
                arrows. The counter is one word, so it is told to behave like
                one. */}
            <span className="whitespace-nowrap text-sm tabular-nums text-muted">{page + 1} / {pageCount}</span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
              disabled={page === pageCount - 1}
              aria-label="More offers"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-[1.5px] border-line-soft text-ink transition-colors hover:border-brand hover:text-brand disabled:opacity-40 disabled:hover:border-line-soft disabled:hover:text-ink"
            >
              →
            </button>
          </div>
        )}
      </div>

      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-3.5" role="list">
        {visible.map((offer) => {
          const thumb = logo ?? resolveImageUrl(offer.image_path ?? offer.banner_image)
          return (
            <li key={offer.id}>
              <Link
                href={`/special-offers/${offer.slug}`}
                className="tk grid h-full grid-cols-[72px_minmax(0,1fr)] overflow-hidden rounded-[18px] border-[1.5px] border-line bg-paper text-ink"
              >
                <span aria-hidden className="flex items-center justify-center border-r-2 border-dashed border-line-soft bg-surface p-2.5">
                  <span className="flex h-[52px] w-[52px] items-center justify-center overflow-hidden rounded-xl bg-white p-1.5">
                    {thumb && <Image src={thumb} alt="" width={104} height={104} sizes="52px" className="h-full w-full object-contain" />}
                  </span>
                </span>
                <span className="flex min-w-0 flex-col gap-[3px] px-4 py-3.5">
                  {/* The bonus TYPE, as the editor named it. Only when filed under one. */}
                  {offer.bonus_category_name && (
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-muted">{offer.bonus_category_name}</span>
                  )}
                  <span className="text-[15px] font-bold leading-[1.3] [overflow-wrap:anywhere]">{offer.title}</span>
                  {offer.bonuses && <span className="text-sm font-bold leading-[1.35] text-brand-dark [overflow-wrap:anywhere]">{offer.bonuses}</span>}
                  <span className="mt-1 text-[13px] font-bold text-brand">View offer →</span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
