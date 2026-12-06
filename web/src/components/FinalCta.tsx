import { Link } from 'react-router-dom'
import { Reveal } from './Reveal'
import { CONTACT_EMAIL, productCopy } from '../data/site'

export function FinalCta({
  title = 'Menüyü dijitale çevirin — ücretsiz',
  text = `${productCopy.ladder}. ${productCopy.publishBound}`,
  primaryTo = '/menu-araci',
  primaryLabel = productCopy.ctaMenu,
  secondaryTo = '/fiyatlandirma',
  secondaryLabel = productCopy.ctaPlans,
}: {
  title?: string
  text?: string
  primaryTo?: string
  primaryLabel?: string
  secondaryTo?: string
  secondaryLabel?: string
}) {
  return (
    <section className="section cta" id="basla">
      <div className="container">
        <Reveal className="cta__panel">
          <h2 className="display display-lg">{title}</h2>
          <p className="lede">{text}</p>
          <div className="cta__actions">
            <Link className="btn btn--light" to={primaryTo}>
              {primaryLabel}
            </Link>
            <Link className="btn btn--ghost-light" to={secondaryTo}>
              {secondaryLabel}
            </Link>
            <a className="btn btn--ghost-light" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
