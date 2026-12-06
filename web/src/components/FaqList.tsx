import { useState } from 'react'
import { Reveal } from './Reveal'

type Item = { q: string; a: string }

export function FaqList({ items }: { items: Item[] }) {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <div className="faq__list">
      {items.map((item, index) => {
        const isOpen = open === index
        return (
          <Reveal key={item.q} delay={0.03 * index}>
            <button
              type="button"
              className={`faq__item ${isOpen ? 'is-open' : ''}`}
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : index)}
            >
              <span className="faq__q">
                {item.q}
                <span className="faq__icon" aria-hidden="true">
                  {isOpen ? '−' : '+'}
                </span>
              </span>
              <span className="faq__a" hidden={!isOpen}>
                {item.a}
              </span>
            </button>
          </Reveal>
        )
      })}
    </div>
  )
}
