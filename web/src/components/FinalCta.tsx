import { Link } from 'react-router-dom'
import { Reveal } from './Reveal'

export function FinalCta({
  title = 'Otelinizde pilotu açın',
  text = 'Taleplerin nereye gittiğini birlikte netleştirelim.',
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
            <a className="btn btn--light" href="mailto:hello@tellboss.app?subject=TellBoss%20Pilot">
              hello@tellboss.app
            </a>
            <Link className="btn btn--ghost-light" to="/iletisim">
              İletişim
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
