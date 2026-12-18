import { useState } from 'react'
import { site } from '../content/site'

export function Faq() {
  const [openQuestion, setOpenQuestion] = useState<number | null>(null)
  const { faq } = site

  return (
    <section id="faq" aria-labelledby="faq-title" className="section-space">
      <div className="site-container grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div>
          <p className="eyebrow text-forest">{faq.eyebrow}</p>
          <h2 id="faq-title" className="section-title">
            {faq.title}
          </h2>
          <p className="mt-6 max-w-[52ch] leading-relaxed text-muted">
            {faq.description}
          </p>
        </div>

        <div className="max-w-[65ch] border-t border-line">
          {faq.items.map((item, index) => {
            const isOpen = openQuestion === index
            const buttonId = `faq-button-${index}`
            const panelId = `faq-panel-${index}`

            return (
              <div key={item.question} className="border-b border-line">
                <h3 className="m-0">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenQuestion(isOpen ? null : index)}
                    className="flex min-h-11 w-full items-center justify-between gap-5 py-6 text-left text-lg font-semibold tracking-[-0.02em]"
                  >
                    {item.question}
                    <span
                      aria-hidden="true"
                      className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-line transition-transform ${
                        isOpen ? 'rotate-45 bg-signal' : ''
                      }`}
                    >
                      <svg viewBox="0 0 16 16" className="size-4" fill="none">
                        <path
                          d="M8 3v10M3 8h10"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                >
                  <p className="m-0 max-w-[62ch] pr-10 pb-7 leading-relaxed text-muted">
                    {item.answer}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
