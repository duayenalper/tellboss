import { Link } from 'react-router-dom'
import { Reveal } from './Reveal'
import { CONTACT_EMAIL } from '../data/site'

export function FinalCta({
  title = 'Ücretsiz Standart ile başlayın',
  text = 'Üyelik yok. Formu doldurun; başvuru bize e-posta olarak gelsin.',
}: {
  title?: string
  text?: string
}) {
  return (
    <section className="section cta" id="basla">
      <div className="container">
        <Reveal className="cta__panel">
          <h2 className="display display-lg">{title}</h2>
          <p className="lede">{text}</p>
          <div className="cta__actions">
            <Link className="btn btn--light" to="/kayit">
              Ücretsiz başvur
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
