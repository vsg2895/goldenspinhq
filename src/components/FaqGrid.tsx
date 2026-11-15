type Item = { readonly question: string; readonly answer: string }

/**
 * The home FAQ, from sites/goldenspinhq-redesign.html (`.faq`): two columns of
 * question cards, each numbered on a gold disc, opening on a + that turns into
 * a – (globals.css). The first is open.
 *
 * Native `<details>`, no client state: every answer is in the server HTML,
 * open or closed — which the FAQPage schema built from the same array needs.
 */
export default function FaqGrid({ items }: { items: readonly Item[] }) {
  return (
    <div className="faq mt-7 grid grid-cols-1 items-start gap-3 min-[61.25rem]:grid-cols-2">
      {items.map((item, i) => (
        <details key={item.question} open={i === 0} className="rounded-[18px] border-[1.5px] border-line bg-paper px-5 open:border-line-soft open:bg-surface">
          <summary className="grid min-h-[60px] cursor-pointer grid-cols-[36px_minmax(0,1fr)_20px] items-center gap-3 py-[18px]">
            <span aria-hidden className="gold-fill flex h-9 w-9 items-center justify-center rounded-full font-display text-[13px] font-extrabold text-brand-ink">
              {i + 1}
            </span>
            <h3 className="text-base font-bold leading-snug text-ink">{item.question}</h3>
          </summary>
          <p className="mb-[18px] text-[15px] leading-[1.7] text-ink-soft sm:ml-12">{item.answer}</p>
        </details>
      ))}
    </div>
  )
}
