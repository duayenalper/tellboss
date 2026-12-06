import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'
import { CONTACT_EMAIL, serviceCatalog } from '../data/site'

type PackageId = 'standart' | 'premium'

export function Auth({ mode }: { mode: 'giris' | 'kayit' }) {
  const defaultPackage: PackageId = mode === 'kayit' ? 'standart' : 'premium'
  const [pkg, setPkg] = useState<PackageId>(defaultPackage)
  const [venueType, setVenueType] = useState<'kafe' | 'otel' | 'ikisi'>('kafe')
  const [name, setName] = useState('')
  const [business, setBusiness] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState('')
  const [note, setNote] = useState('')
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(serviceCatalog.map((s) => s.id)),
  )

  const title = pkg === 'standart' ? 'Ücretsiz Standart başvuru' : 'Premium başvuru'
  const lede =
    pkg === 'standart'
      ? 'Üye olmadan ilerleriz. Önce menü aracından tellboss-menu JSON üretin; formu doldurunca mailinize o dosyayı ekleyin. Ham PDF şart değil.'
      : 'Üye olmadan Premium siparişini iletin. İstediğiniz hizmetleri bırakın, istemediklerinizi çarpı ile çıkarın — menü JSON’u varsa ekleyin.'

  const groups = useMemo(() => {
    const map = new Map<string, typeof serviceCatalog>()
    for (const item of serviceCatalog) {
      const list = map.get(item.group) ?? []
      list.push(item)
      map.set(item.group, list)
    }
    return [...map.entries()]
  }, [])

  function toggleService(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const chosen = serviceCatalog.filter((s) => selected.has(s.id)).map((s) => s.label)
    const removed = serviceCatalog.filter((s) => !selected.has(s.id)).map((s) => s.label)
    const body = [
      `Paket: ${pkg === 'standart' ? 'Standart (ücretsiz)' : 'Premium (ücretli)'}`,
      `İşletme tipi: ${venueType}`,
      `Yetkili: ${name}`,
      `İşletme: ${business}`,
      `E-posta: ${email}`,
      `Telefon: ${phone || '—'}`,
      `Şehir: ${city || '—'}`,
      '',
      'İstenen hizmetler:',
      ...chosen.map((l) => `• ${l}`),
      '',
      removed.length ? 'Çıkarılanlar:' : '',
      ...removed.map((l) => `• ${l}`),
      '',
      `Not: ${note || '—'}`,
      '',
      'Menü: menü aracından indirdiğiniz şifreli .tbmenu dosyasını ekleyin. Ham PDF gerekmez.',
    ]
      .filter(Boolean)
      .join('\n')

    const subject = encodeURIComponent(
      `TellBoss ${pkg === 'standart' ? 'Standart' : 'Premium'} başvuru — ${business || name}`,
    )
    const href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${encodeURIComponent(body)}`
    window.location.href = href
  }

  return (
    <section className="section auth auth--wide">
      <Seo title={title} />
      <div className="container auth__card auth__card--wide">
        <Reveal>
          <p className="wordmark">
            Tell<span>Boss</span>
          </p>
          <h1 className="display display-lg">{title}</h1>
          <p className="lede">{lede}</p>

          <div className="package-toggle" role="group" aria-label="Paket">
            <button
              type="button"
              className={pkg === 'standart' ? 'is-on' : ''}
              onClick={() => setPkg('standart')}
            >
              Standart · ücretsiz
            </button>
            <button
              type="button"
              className={pkg === 'premium' ? 'is-on' : ''}
              onClick={() => setPkg('premium')}
            >
              Premium · ücretli
            </button>
          </div>

          <form className="auth__form" onSubmit={onSubmit}>
            <fieldset className="auth__fieldset">
              <legend>İşletme tipi</legend>
              <div className="chip-select">
                {(
                  [
                    ['kafe', 'Kafe / pastane'],
                    ['otel', 'Otel / pansiyon'],
                    ['ikisi', 'İkisi'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className={venueType === id ? 'is-on' : ''}
                    onClick={() => setVenueType(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>

            <label>
              Yetkili adı
              <input
                type="text"
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Adınız"
                required
              />
            </label>
            <label>
              İşletme adı
              <input
                type="text"
                name="business"
                value={business}
                onChange={(e) => setBusiness(e.target.value)}
                placeholder="Örn. Sahil Butik Otel / Köşe Kahve"
                required
              />
            </label>
            <label>
              E-posta
              <input
                type="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="isletme@ornek.com"
                required
              />
            </label>
            <label>
              Telefon
              <input
                type="tel"
                name="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="05xx xxx xx xx"
              />
            </label>
            <label>
              Şehir
              <input
                type="text"
                name="city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="İstanbul"
              />
            </label>

            <fieldset className="auth__fieldset">
              <legend>Menü ve hizmetler</legend>
              <p className="auth__hint">
                Hepsi seçili gelir. İşletmenizde olmayanı çarpı ile çıkarın. Ekstra kurulum adımı yok — bu liste
                başvurunuz olur.
              </p>
              {groups.map(([group, items]) => (
                <div key={group} className="service-group">
                  <p className="eyebrow">{group}</p>
                  <div className="service-chips">
                    {items.map((item) => {
                      const on = selected.has(item.id)
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={`service-chip ${on ? 'is-on' : 'is-off'}`}
                          onClick={() => toggleService(item.id)}
                          aria-pressed={on}
                        >
                          <span>{item.label}</span>
                          <span className="service-chip__x" aria-hidden="true">
                            {on ? '×' : '+'}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </fieldset>

            <label>
              Not (isteğe bağlı)
              <textarea
                name="note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Masa / oda sayısı, özel istek…"
              />
            </label>

            <button className="btn btn--primary" type="submit">
              Gönder — {CONTACT_EMAIL}
            </button>
          </form>

          <p className="auth__note">
            Üyelik açılmaz. Gönder, e-posta uygulamanızı açar; başvuru {CONTACT_EMAIL} adresine iletilir. Menüyü{' '}
            <Link to="/menu-araci">menü aracından</Link> şifreli .tbmenu olarak indirip ekleyin.
          </p>
          <p className="center-note">
            {pkg === 'standart' ? (
              <>
                <Link to="/menu-araci">Menü aracını aç</Link>
                {' · '}
                Premium mu düşünüyorsunuz? <button type="button" className="text-link-btn" onClick={() => setPkg('premium')}>Paketi değiştir</button>
                {' · '}
                <Link to="/fiyatlandirma">Fiyatlandırma</Link>
              </>
            ) : (
              <>
                Ücretsiz Standart için <button type="button" className="text-link-btn" onClick={() => setPkg('standart')}>paketi değiştir</button>
                {' · '}
                <Link to="/menu-araci">Menü aracı</Link>
                {' · '}
                <Link to="/demo">Demo</Link>
              </>
            )}
          </p>
        </Reveal>
      </div>
    </section>
  )
}
