import { PlusIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useSite } from '../content/useSite'

export function Faq() {
  const [openQuestion, setOpenQuestion] = useState<number | null>(null)
  const { faq } = useSite()

  return (
    <section id="faq" aria-labelledby="faq-title" className="section-space">
      <div className="site-container grid gap-10 lg:grid-cols-12 lg:gap-12">
        {/* The heading stays in view while the questions scroll past on wide screens. */}
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          <h2 id="faq-title" className="section-title reveal">
            {faq.title}
          </h2>
          <p className="lede reveal mt-5">{faq.description}</p>
        </div>

        <div className="lg:col-span-7">
          {faq.items.map((item, index) => {
            const isOpen = openQuestion === index
            const buttonId = `faq-button-${index}`
            const panelId = `faq-panel-${index}`

            return (
              <div key={index} className="reveal border-b border-line first:border-t">
                <h3 className="m-0">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenQuestion(isOpen ? null : index)}
                    className="group flex min-h-11 w-full items-center justify-between gap-6 py-6 text-start text-lg font-medium tracking-[-0.015em] md:text-xl"
                  >
                    {item.question}
                    <span
                      aria-hidden="true"
                      className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full border transition-[transform,background-color,border-color] duration-300 ${
                        isOpen
                          ? 'rotate-45 border-transparent bg-signal text-on-signal'
                          : 'border-line group-hover:border-ink'
                      }`}
                    >
                      <PlusIcon className="size-4" />
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className="faq-panel"
                >
                  <p className="m-0 max-w-[62ch] pe-14 pb-7 leading-relaxed text-muted">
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
