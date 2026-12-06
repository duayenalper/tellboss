import { Link } from 'react-router-dom'
import { Reveal } from './Reveal'

export function PageHero({
  eyebrow,
  title,
  text,
  primaryTo,
  primaryLabel = 'Ücretsiz menü aracı',
  secondaryTo,
  secondaryLabel,
}: {
  eyebrow?: string
  title: string
  text: string
  primaryTo?: string
  primaryLabel?: string
  secondaryTo?: string
  secondaryLabel?: string
}) {
  return (
    <section className="page-hero">
      <div className="container">
        <Reveal>
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          <h1 className="display display-lg">{title}</h1>
          <p className="lede">{text}</p>
          {(primaryTo || secondaryTo) && (
            <div className="hero__actions">
              {primaryTo ? (
                <Link className="btn btn--primary" to={primaryTo}>
                  {primaryLabel}
                </Link>
              ) : null}
              {secondaryTo && secondaryLabel ? (
                <Link className="btn btn--ghost" to={secondaryTo}>
                  {secondaryLabel}
                </Link>
              ) : null}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  )
}
