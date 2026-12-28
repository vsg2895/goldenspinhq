import Link from 'next/link'

/**
 * GoldenSpinHQ brand mark, from sites/goldenspinhq-redesign.html: a polished
 * gold coin carrying the "G", the wordmark with "HQ" in gold, and the tagline.
 *
 * The Link's name is its visible text plus a hidden " home" — no aria-label
 * that could disagree with what is on screen. The coin is decoration.
 *
 * `onDark` is kept for the footer's call; on this all-dark site the two
 * variants only differ in the tagline's grey.
 */
/*
 * The line under the wordmark, overridable from the admin.
 *
 * A DEFAULT rather than a required prop: Logo is rendered twice in the layout
 * (header and footer) and the two must never drift, and a site whose admin has
 * set nothing — or whose copy endpoint was unreachable — has to go on showing
 * this exact string. `tagline={undefined}` therefore lands here, which is what
 * the layout passes when the field is unset.
 */
const DEFAULT_TAGLINE = 'The gold standard in free spins'

export default function Logo({
  className = '',
  onDark = false,
  tagline = DEFAULT_TAGLINE,
}: {
  tagline?: string
  className?: string
  onDark?: boolean
}) {
  return (
    <Link
      href="/"
      className={`inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ${
        onDark ? 'focus-visible:ring-offset-night' : 'focus-visible:ring-offset-cream'
      } ${className}`.trim()}
    >
      <span
        aria-hidden
        className="gold-fill flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full font-display text-lg font-extrabold text-brand-ink shadow-[inset_0_0_0_3px_rgba(42,20,33,0.25)]"
      >
        G
      </span>

      <span className="flex flex-col leading-none">
        <span className="font-display text-[19px] font-bold tracking-[-0.025em] text-ink">
          GoldenSpin<span className="gold-text">HQ</span>
        </span>
        {/* Hidden under 400px: the longest tagline in the network, and on a
            narrow phone the mark plus it leaves no room for the menu button. */}
        <span aria-hidden
          className={`mt-[5px] text-[11px] font-bold uppercase tracking-[0.08em] max-[25rem]:hidden ${
            onDark ? 'text-night-muted' : 'text-muted'
          }`}
        >
          {tagline}
        </span>
        <span className="sr-only"> home</span>
      </span>
    </Link>
  )
}
